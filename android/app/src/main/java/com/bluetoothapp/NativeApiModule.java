package com.bluetoothapp;

import com.facebook.react.bridge.Promise;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableMap;
import com.facebook.react.bridge.WritableNativeMap;
import com.google.android.gms.common.api.Api;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.ObjectOutputStream;
import java.io.OutputStream;
import java.io.Serializable;
import java.util.zip.GZIPOutputStream;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class NativeApiModule extends ReactContextBaseJavaModule {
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
       System.out.println("NativeApiModule: Create event called with name: " + token
               + " and data: " + data);

       //convert the data to a byte array/ or gzip compression
        System.out.println("Data in gzip format" + gzip(String.valueOf(data).getBytes()));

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
}
