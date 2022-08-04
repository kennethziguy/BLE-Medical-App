package com.bluetoothapp;

import android.app.Notification;
import android.app.PendingIntent;
import android.content.Intent;
import android.os.Build;
import android.os.Bundle;
import android.util.Log;
import android.view.View;
import android.widget.Toast;

import androidx.annotation.RequiresApi;
import androidx.core.content.ContextCompat;

import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableArray;
import com.facebook.react.bridge.WritableNativeMap;
import com.google.android.gms.common.api.Api;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.ObjectOutputStream;
import java.io.OutputStream;
import java.io.Serializable;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.zip.GZIPOutputStream;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class NativeApiModule extends ReactContextBaseJavaModule {
    public static Callback callback = null;
    NativeApiModule(ReactApplicationContext context) {
       super(context);
   }


    // add to NativeAPICalls.java
@Override
public String getName() {
   return "NativeApiModule";
}

@ReactMethod
public void ingestMedicalData(String url, String token, String data, Promise result){
   try{
       //Make the api call
       OkHttpClient client = new OkHttpClient().newBuilder()
               .build();
       MediaType mediaType = MediaType.parse("application/json");
       RequestBody body = RequestBody.create(mediaType,gzip(data.getBytes()));
       Request request = new Request.Builder()
               .url(url)
               .method("POST", body)
               .addHeader("Content-Encoding", "gzip")
               .addHeader("Content-Type", "application/json")
               .addHeader("N1-Session-Token", token)
               .addHeader("Cache-Control", "no-cache")
               .build();
       Response response = client.newCall(request).execute();
       System.out.println("Api result:" + response.toString());
       System.out.println("Api result:" + response.message());

       //Send the response back to js
       WritableNativeMap map = new WritableNativeMap();
       map.putString("response",response.toString());
       result.resolve(map);
   }catch (Exception e){
       result.reject("ingesting data failed",e);
   }
}


    public static byte[] gzip(byte[] val) throws IOException {
        ByteArrayOutputStream bos = new ByteArrayOutputStream(val.length);
        GZIPOutputStream gos = null;
        try {
            gos = new GZIPOutputStream(bos);
            gos.write(val, 0, val.length);
            gos.finish();
            gos.flush();
            bos.flush();
            val = bos.toByteArray();
        } finally {
            if (gos != null)
                gos.close();
            if (bos != null)
                bos.close();
        }
        return val;
    }
    @ReactMethod
    public void startService(Callback method) {
        Intent serviceIntent = new Intent(getReactApplicationContext(), DataUploadService.class);
        callback = method;
        //serviceIntent.putExtras((Intent) method);
        ContextCompat.startForegroundService(getReactApplicationContext(), serviceIntent);
    }
    @ReactMethod
    public void stopService() {
        Intent serviceIntent = new Intent(getReactApplicationContext(), DataUploadService.class);
        getReactApplicationContext().stopService(serviceIntent);
    }


}

