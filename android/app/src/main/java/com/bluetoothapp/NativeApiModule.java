package com.bluetoothapp;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;

import java.io.IOException;

import okhttp3.MediaType;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.RequestBody;
import okhttp3.Response;

public class NativeAPICalls extends ReactContextBaseJavaModule {
    NativeAPICalls(ReactApplicationContext context) {
       super(context);
   }

   // add to NativeAPICalls.java
@Override
public String getName() {
   return "NativeAPICalls";
}

@ReactMethod
public Response ingestMedicalData(String url, String token, String data) throws IOException {
    OkHttpClient client = new OkHttpClient().newBuilder()
  .build();
MediaType mediaType = MediaType.parse("application/json");
RequestBody body = RequestBody.create(mediaType,data);
Request request = new Request.Builder()
  .url(url)
  .method("POST", body)
  .addHeader("Content-Encoding", "gzip")
  .addHeader("Content-Type", "application/json")
  .addHeader("N1-Session-Token", token)
  .addHeader("Cache-Control", "no-cache")
  .build();
 Response response = client.newCall(request).execute();
 return response;
}

}
