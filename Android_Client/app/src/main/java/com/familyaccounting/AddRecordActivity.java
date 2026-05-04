package com.familyaccounting;

import android.app.DatePickerDialog;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.ArrayAdapter;
import android.widget.AutoCompleteTextView;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;

import com.familyaccounting.models.Record;
import com.familyaccounting.utils.ApiClient;
import com.google.android.material.button.MaterialButtonToggleGroup;

import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class AddRecordActivity extends AppCompatActivity {
    private MaterialButtonToggleGroup rgType;
    private EditText etAmount;
    private AutoCompleteTextView spinnerCategory;
    private Button btnSelectDate;
    private EditText etRemark;
    private Button btnSave;
    private String userId;
    private String selectedDate;
    private ExecutorService executor;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_add_record);

        SharedPreferences prefs = getSharedPreferences("FamilyAccounting", MODE_PRIVATE);
        userId = prefs.getString("userId", null);

        executor = Executors.newSingleThreadExecutor();

        rgType = findViewById(R.id.rg_type);
        etAmount = findViewById(R.id.et_amount);
        spinnerCategory = findViewById(R.id.spinner_category);
        btnSelectDate = findViewById(R.id.btn_select_date);
        etRemark = findViewById(R.id.et_remark);
        btnSave = findViewById(R.id.btn_save);

        String[] categories = {"餐饮", "交通", "购物", "娱乐", "工资", "其他"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_item, categories);
        spinnerCategory.setAdapter(adapter);

        Calendar calendar = Calendar.getInstance();
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM-dd", Locale.getDefault());
        selectedDate = sdf.format(calendar.getTime());
        btnSelectDate.setText(selectedDate);

        btnSelectDate.setOnClickListener(v -> {
            Calendar cal = Calendar.getInstance();
            new DatePickerDialog(AddRecordActivity.this,
                    (view, year, month, dayOfMonth) -> {
                        selectedDate = String.format(Locale.getDefault(), "%04d-%02d-%02d", year, month + 1, dayOfMonth);
                        btnSelectDate.setText(selectedDate);
                    },
                    cal.get(Calendar.YEAR),
                    cal.get(Calendar.MONTH),
                    cal.get(Calendar.DAY_OF_MONTH)
            ).show();
        });

        btnSave.setOnClickListener(v -> saveRecord());
    }

    private void saveRecord() {
        String amountStr = etAmount.getText().toString().trim();
        if (amountStr.isEmpty()) {
            Toast.makeText(this, "请输入金额", Toast.LENGTH_SHORT).show();
            return;
        }

        double amount;
        try {
            amount = Double.parseDouble(amountStr);
            if (amount <= 0) {
                Toast.makeText(this, "金额必须大于0", Toast.LENGTH_SHORT).show();
                return;
            }
        } catch (NumberFormatException e) {
            Toast.makeText(this, "金额格式错误", Toast.LENGTH_SHORT).show();
            return;
        }

        String type = rgType.getCheckedButtonId() == R.id.rb_income ? "income" : "expense";
        String category = spinnerCategory.getText().toString();
        String remark = etRemark.getText().toString().trim();

        Record record = new Record();
        record.setUserId(userId);
        record.setType(type);
        record.setCategory(category);
        record.setAmount(amount);
        record.setDate(selectedDate);
        record.setRemark(remark);

        executor.execute(() -> {
            try {
                ApiClient.getInstance().createRecord(record);
                runOnUiThread(() -> {
                    Toast.makeText(AddRecordActivity.this, "保存成功", Toast.LENGTH_SHORT).show();
                    finish();
                });
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(AddRecordActivity.this, "保存失败: " + e.getMessage(), Toast.LENGTH_SHORT).show());
            }
        });
    }

    @Override
    protected void onDestroy() {
        super.onDestroy();
        if (executor != null) {
            executor.shutdown();
        }
    }
}
