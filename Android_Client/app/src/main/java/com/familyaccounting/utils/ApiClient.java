package com.familyaccounting.utils;

import com.familyaccounting.models.ApiResponse;
import com.familyaccounting.models.LoginResponse;
import com.familyaccounting.models.Record;
import com.familyaccounting.models.Statistics;
import com.google.gson.Gson;
import com.google.gson.reflect.TypeToken;
import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

import java.io.IOException;
import java.lang.reflect.Type;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

public class ApiClient {
    private static ApiClient instance;
    private final OkHttpClient client;
    private final Gson gson;
    private static final String BASE_URL = "http://10.0.2.2:3000";
    private static final MediaType JSON = MediaType.get("application/json; charset=utf-8");

    private ApiClient() {
        this.client = new OkHttpClient();
        this.gson = new Gson();
    }

    public static synchronized ApiClient getInstance() {
        if (instance == null) {
            instance = new ApiClient();
        }
        return instance;
    }

    public LoginResponse login(String username, String password) throws IOException {
        Map<String, String> credentials = new HashMap<>();
        credentials.put("username", username);
        credentials.put("password", password);

        String json = gson.toJson(credentials);
        RequestBody body = RequestBody.create(json, JSON);

        Request request = new Request.Builder()
                .url(BASE_URL + "/api/login")
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            
            if (!response.isSuccessful()) {
                ApiResponse errorResponse = gson.fromJson(responseBody, ApiResponse.class);
                String errorMsg = errorResponse.getMessage() != null ? errorResponse.getMessage() : "Login failed";
                throw new IOException(errorMsg);
            }
            
            return gson.fromJson(responseBody, LoginResponse.class);
        }
    }

    public LoginResponse register(String username, String password) throws IOException {
        Map<String, String> credentials = new HashMap<>();
        credentials.put("username", username);
        credentials.put("password", password);

        String json = gson.toJson(credentials);
        RequestBody body = RequestBody.create(json, JSON);

        Request request = new Request.Builder()
                .url(BASE_URL + "/api/register")
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            
            if (!response.isSuccessful()) {
                ApiResponse errorResponse = gson.fromJson(responseBody, ApiResponse.class);
                String errorMsg = errorResponse.getMessage() != null ? errorResponse.getMessage() : "Registration failed";
                throw new IOException(errorMsg);
            }
            
            return gson.fromJson(responseBody, LoginResponse.class);
        }
    }

    public ApiResponse createRecord(Record record) throws IOException {
        String json = gson.toJson(record);
        RequestBody body = RequestBody.create(json, JSON);

        Request request = new Request.Builder()
                .url(BASE_URL + "/api/records")
                .post(body)
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            ApiResponse apiResponse = gson.fromJson(responseBody, ApiResponse.class);
            
            if (!response.isSuccessful()) {
                throw new IOException("Create record failed: " + apiResponse.getMessage());
            }
            
            return apiResponse;
        }
    }

    public List<Record> getRecords(String userId) throws IOException {
        Request request = new Request.Builder()
                .url(BASE_URL + "/api/records?userId=" + userId)
                .get()
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            
            if (!response.isSuccessful()) {
                ApiResponse apiResponse = gson.fromJson(responseBody, ApiResponse.class);
                throw new IOException("Get records failed: " + apiResponse.getMessage());
            }
            
            Type responseType = new TypeToken<ApiResponse>(){}.getType();
            ApiResponse apiResponse = gson.fromJson(responseBody, responseType);
            
            String dataJson = gson.toJson(apiResponse.getData());
            Type listType = new TypeToken<List<Record>>(){}.getType();
            return gson.fromJson(dataJson, listType);
        }
    }

    public ApiResponse deleteRecord(String recordId) throws IOException {
        Request request = new Request.Builder()
                .url(BASE_URL + "/api/records/" + recordId)
                .delete()
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            ApiResponse apiResponse = gson.fromJson(responseBody, ApiResponse.class);
            
            if (!response.isSuccessful()) {
                throw new IOException("Delete record failed: " + apiResponse.getMessage());
            }
            
            return apiResponse;
        }
    }

    public Statistics getStatistics(String userId, String month) throws IOException {
        Request request = new Request.Builder()
                .url(BASE_URL + "/api/statistics?userId=" + userId + "&month=" + month)
                .get()
                .build();

        try (Response response = client.newCall(request).execute()) {
            String responseBody = response.body().string();
            
            if (!response.isSuccessful()) {
                ApiResponse apiResponse = gson.fromJson(responseBody, ApiResponse.class);
                throw new IOException("Get statistics failed: " + apiResponse.getMessage());
            }
            
            Type responseType = new TypeToken<ApiResponse>(){}.getType();
            ApiResponse apiResponse = gson.fromJson(responseBody, responseType);
            
            String dataJson = gson.toJson(apiResponse.getData());
            return gson.fromJson(dataJson, Statistics.class);
        }
    }
}
