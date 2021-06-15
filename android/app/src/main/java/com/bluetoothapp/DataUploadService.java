package com.bluetoothapp;

import android.app.Notification;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.widget.Toast;

import androidx.core.app.NotificationCompat;

import javax.annotation.Nullable;

import com.facebook.react.HeadlessJsTaskService;
import com.facebook.react.bridge.Arguments;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.jstasks.HeadlessJsTaskConfig;
import com.facebook.react.jstasks.LinearCountingRetryPolicy;

import static com.bluetoothapp.MainActivity.CHANNEL_ID;

public class DataUploadService extends HeadlessJsTaskService {



    @Override
    protected @Nullable
    HeadlessJsTaskConfig getTaskConfig(Intent intent) {
        Bundle extras = intent.getExtras();
        if (extras != null) {
           return new HeadlessJsTaskConfig(
                    CHANNEL_ID,
                    Arguments.fromBundle(extras),
                    5000, // timeout for the task
                    true
            );

        }
        return null;
    }

    @Override
    public int onStartCommand(Intent intent, int flags, int startId) {


        Intent notificationIntent = new Intent(this, MainActivity.class);
        PendingIntent pendingIntent = PendingIntent.getActivity(this,
                0, notificationIntent, 0);

        Notification notification = new NotificationCompat.Builder(this,CHANNEL_ID)
                .setContentTitle("Recording Medical Data")
                .setContentText("We are sending your medical data to your provider")
                .setSmallIcon(R.drawable.splashscreen_image)
                .setContentIntent(pendingIntent)
                .build();

        NativeApiModule.callback.invoke();

        startForeground(1, notification);
        //do heavy work on a background thread
        //stopSelf();
        return START_NOT_STICKY;
    }


}
