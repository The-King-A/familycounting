package com.familyaccounting.adapters;

import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;

import androidx.annotation.NonNull;
import androidx.recyclerview.widget.RecyclerView;

import com.familyaccounting.R;
import com.familyaccounting.models.Record;

import java.util.ArrayList;
import java.util.List;

public class RecordAdapter extends RecyclerView.Adapter<RecordAdapter.ViewHolder> {
    private List<Record> records = new ArrayList<>();
    private OnItemLongClickListener longClickListener;

    public interface OnItemLongClickListener {
        void onItemLongClick(Record record);
    }

    public void setOnItemLongClickListener(OnItemLongClickListener listener) {
        this.longClickListener = listener;
    }

    public void setRecords(List<Record> records) {
        this.records = records != null ? records : new ArrayList<>();
        notifyDataSetChanged();
    }

    @NonNull
    @Override
    public ViewHolder onCreateViewHolder(@NonNull ViewGroup parent, int viewType) {
        View view = LayoutInflater.from(parent.getContext())
                .inflate(R.layout.item_record, parent, false);
        return new ViewHolder(view);
    }

    @Override
    public void onBindViewHolder(@NonNull ViewHolder holder, int position) {
        Record record = records.get(position);
        
        holder.tvCategory.setText(record.getCategory());
        holder.tvDate.setText(record.getDate());
        
        if (record.getRemark() != null && !record.getRemark().isEmpty()) {
            holder.tvRemark.setVisibility(View.VISIBLE);
            holder.tvRemark.setText(record.getRemark());
        } else {
            holder.tvRemark.setVisibility(View.GONE);
        }
        
        String amountText;
        int amountColor;
        if ("income".equals(record.getType())) {
            amountText = "+" + String.format("%.2f", record.getAmount());
            amountColor = holder.itemView.getContext().getColor(R.color.income_green);
        } else {
            amountText = "-" + String.format("%.2f", record.getAmount());
            amountColor = holder.itemView.getContext().getColor(R.color.expense_red);
        }
        holder.tvAmount.setText(amountText);
        holder.tvAmount.setTextColor(amountColor);
        holder.viewCategoryIndicator.setBackgroundColor(amountColor);
        
        holder.itemView.setOnLongClickListener(v -> {
            if (longClickListener != null) {
                longClickListener.onItemLongClick(record);
                return true;
            }
            return false;
        });
    }

    @Override
    public int getItemCount() {
        return records.size();
    }

    static class ViewHolder extends RecyclerView.ViewHolder {
        TextView tvCategory;
        TextView tvDate;
        TextView tvRemark;
        TextView tvAmount;
        View viewCategoryIndicator;

        ViewHolder(@NonNull View itemView) {
            super(itemView);
            tvCategory = itemView.findViewById(R.id.tv_category);
            tvDate = itemView.findViewById(R.id.tv_date);
            tvRemark = itemView.findViewById(R.id.tv_remark);
            tvAmount = itemView.findViewById(R.id.tv_amount);
            viewCategoryIndicator = itemView.findViewById(R.id.view_category_indicator);
        }
    }
}
