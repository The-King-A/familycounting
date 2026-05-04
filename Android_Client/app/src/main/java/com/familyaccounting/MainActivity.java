package com.familyaccounting;

import android.app.AlertDialog;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Bundle;
import android.view.View;
import android.widget.Button;
import android.widget.Toast;

import androidx.appcompat.app.AppCompatActivity;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;

import com.familyaccounting.adapters.RecordAdapter;
import com.familyaccounting.models.Record;
import com.familyaccounting.utils.ApiClient;
import com.google.android.material.floatingactionbutton.FloatingActionButton;

import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class MainActivity extends AppCompatActivity {
    private RecyclerView rvRecords;
    private RecordAdapter adapter;
    private FloatingActionButton fabAdd;
    private Button btnStatistics;
    private String userId;
    private ExecutorService executor;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_main);

        SharedPreferences prefs = getSharedPreferences("FamilyAccounting", MODE_PRIVATE);
        userId = prefs.getString("userId", null);

        executor = Executors.newSingleThreadExecutor();

        rvRecords = findViewById(R.id.rv_records);
        fabAdd = findViewById(R.id.fab_add);
        btnStatistics = findViewById(R.id.btn_statistics);

        rvRecords.setLayoutManager(new LinearLayoutManager(this));
        adapter = new RecordAdapter();
        rvRecords.setAdapter(adapter);

        adapter.setOnItemLongClickListener(record -> {
            new AlertDialog.Builder(MainActivity.this)
                    .setTitle("删除记录")
                    .setMessage("确定要删除这条记录吗？")
                    .setPositiveButton("删除", (dialog, which) -> deleteRecord(record.getId()))
                    .setNegativeButton("取消", null)
                    .show();
        });

        fabAdd.setOnClickListener(v -> {
            Intent intent = new Intent(MainActivity.this, AddRecordActivity.class);
            startActivity(intent);
        });

        btnStatistics.setOnClickListener(v -> {
            Intent intent = new Intent(MainActivity.this, StatisticsActivity.class);
            startActivity(intent);
        });
    }

    @Override
    protected void onResume() {
        super.onResume();
        loadRecords();
    }

    private void loadRecords() {
        executor.execute(() -> {
            try {
                List<Record> records = ApiClient.getInstance().getRecords(userId);
                runOnUiThread(() -> adapter.setRecords(records));
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "加载记录失败: " + e.getMessage(), Toast.LENGTH_SHORT).show());
            }
        });
    }

    private void deleteRecord(String recordId) {
        executor.execute(() -> {
            try {
                ApiClient.getInstance().deleteRecord(recordId);
                runOnUiThread(() -> {
                    Toast.makeText(MainActivity.this, "删除成功", Toast.LENGTH_SHORT).show();
                    loadRecords();
                });
            } catch (Exception e) {
                runOnUiThread(() -> Toast.makeText(MainActivity.this, "删除失败: " + e.getMessage(), Toast.LENGTH_SHORT).show());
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