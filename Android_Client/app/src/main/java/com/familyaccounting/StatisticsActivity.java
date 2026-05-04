package com.familyaccounting;

import android.app.AlertDialog;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.widget.Button;
import android.widget.TextView;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.familyaccounting.adapters.CategoryBreakdownAdapter;
import com.familyaccounting.models.Statistics;
import com.familyaccounting.utils.ApiClient;

import java.text.SimpleDateFormat;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class StatisticsActivity extends AppCompatActivity {
    private Button btnSelectMonth;
    private TextView tvTotalIncome;
    private TextView tvTotalExpense;
    private RecyclerView rvCategoryBreakdown;
    private CategoryBreakdownAdapter adapter;
    private String userId;
    private String selectedMonth;
    private ExecutorService executor;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_statistics);

        SharedPreferences prefs = getSharedPreferences("FamilyAccounting", MODE_PRIVATE);
        userId = prefs.getString("userId", null);

        executor = Executors.newSingleThreadExecutor();

        btnSelectMonth = findViewById(R.id.btn_select_month);
        tvTotalIncome = findViewById(R.id.tv_total_income);
        tvTotalExpense = findViewById(R.id.tv_total_expense);
        rvCategoryBreakdown = findViewById(R.id.rv_category_breakdown);

        rvCategoryBreakdown.setLayoutManager(new LinearLayoutManager(this));
        adapter = new CategoryBreakdownAdapter();
        rvCategoryBreakdown.setAdapter(adapter);

        Calendar calendar = Calendar.getInstance();
        SimpleDateFormat sdf = new SimpleDateFormat("yyyy-MM", Locale.getDefault());
        selectedMonth = sdf.format(calendar.getTime());
        btnSelectMonth.setText(selectedMonth);

        btnSelectMonth.setOnClickListener(v -> showMonthPicker());

        loadStatistics();
    }

    private void showMonthPicker() {
        Calendar calendar = Calendar.getInstance();
        int currentYear = calendar.get(Calendar.YEAR);
        int currentMonth = calendar.get(Calendar.MONTH);

        String[] years = new String[10];
        for (int i = 0; i < 10; i++) {
            years[i] = String.valueOf(currentYear - i);
        }

        String[] months = new String[12];
        for (int i = 0; i < 12; i++) {
            months[i] = String.format(Locale.getDefault(), "%02d", i + 1);
        }

        AlertDialog.Builder builder = new AlertDialog.Builder(this);
        builder.setTitle("选择月份");

        String[] yearMonths = new String[120];
        for (int i = 0; i < 10; i++) {
            for (int j = 0; j < 12; j++) {
                yearMonths[i * 12 + j] = years[i] + "-" + months[j];
            }
        }

        builder.setItems(yearMonths, (dialog, which) -> {
            selectedMonth = yearMonths[which];
            btnSelectMonth.setText(selectedMonth);
            loadStatistics();
        });

        builder.show();
    }

    private void loadStatistics() {
        executor.execute(() -> {
            try {
                Statistics statistics = ApiClient.getInstance().getStatistics(userId, selectedMonth);
                runOnUiThread(() -> {
                    tvTotalIncome.setText(String.format(Locale.getDefault(), "%.2f", statistics.getTotalIncome()));
                    tvTotalExpense.setText(String.format(Locale.getDefault(), "%.2f", statistics.getTotalExpense()));

                    List<CategoryBreakdownAdapter.CategoryItem> items = new ArrayList<>();
                    if (statistics.getCategoryBreakdown() != null) {
                        for (Map.Entry<String, Double> entry : statistics.getCategoryBreakdown().entrySet()) {
                            items.add(new CategoryBreakdownAdapter.CategoryItem(entry.getKey(), entry.getValue()));
                        }
                    }
                    adapter.setItems(items);
                });
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(StatisticsActivity.this, "加载统计失败: " + e.getMessage(), Toast.LENGTH_SHORT).show());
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
