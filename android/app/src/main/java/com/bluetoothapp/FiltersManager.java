package com.bluetoothapp;

import android.os.Build;

import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;

import com.facebook.react.bridge.Callback;
import com.facebook.react.bridge.NativeModule;
import com.facebook.react.bridge.ReactApplicationContext;
import com.facebook.react.bridge.ReactContext;
import com.facebook.react.bridge.ReactContextBaseJavaModule;
import com.facebook.react.bridge.ReactMethod;
import com.facebook.react.bridge.ReadableArray;
import com.facebook.react.bridge.WritableArray;

import org.jetbrains.annotations.NotNull;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.HashMap;

public class FiltersManager extends ReactContextBaseJavaModule {
    FiltersManager(ReactApplicationContext context) {
        super(context);
    }

    @NonNull
    @NotNull
    @Override
    public String getName() {
        return "FiltersManager";
    }

    @RequiresApi(api = Build.VERSION_CODES.N)
    @ReactMethod
    public void mediumFilter(ReadableArray signal, Callback callback){

        ArrayList<Object> signalArrayList =  signal.toArrayList();
        Object[] signalArray = signalArrayList.toArray();

        ArrayList<Double> resultList = new ArrayList<>();
        int leftIndex;
        int rightIndex;
        for(int i = 0; i <signalArrayList.size(); i++){

            leftIndex = i <= 100 ? 0:i - 100;
            rightIndex = signalArray.length - 1 - i <= 100 ? i + (signalArray.length - 1 - i):i + 100;

            double currentIndex = ((Double) signalArray[i]).doubleValue();

                Object[] range =  Arrays.copyOfRange(signalArray,leftIndex,rightIndex + 1);
                Arrays.sort(range);
                Double value = currentIndex - Math.ceil((double)range[range.length/2]);
                resultList.add(value);
        }
        callback.invoke(resultList.toString());
    }

    /**
     * Calculates the median for a list of values ({@code Number} objects).
     * If {@code copyAndSort} is {@code false}, the list is assumed
     * to be presorted in ascending order by value.
     *
     * @param values  the values ({@code null} permitted).
     * @param copyAndSort  a flag that controls whether the list of values is
     *                     copied and sorted.
     *
     * @return The median.
     */
    public  double calculateMedian(List values, boolean copyAndSort) {

        double result = Double.NaN;
        if (values != null) {
            if (copyAndSort) {
                int itemCount = values.size();
                List copy = new ArrayList(itemCount);
                for (int i = 0; i < itemCount; i++) {
                    copy.add(i, values.get(i));
                }
                Collections.sort(copy);
                values = copy;
            }
            int count = values.size();
            if (count > 0) {
                if (count % 2 == 1) {
                    if (count > 1) {
                        Number value = (Number) values.get((count - 1) / 2);
                        result = value.doubleValue();
                    }
                    else {
                        Number value = (Number) values.get(0);
                        result = value.doubleValue();
                    }
                }
                else {
                    Number value1 = (Number) values.get(count / 2 - 1);
                    Number value2 = (Number) values.get(count / 2);
                    result = (value1.doubleValue() + value2.doubleValue())
                            / 2.0;
                }
            }
        }
        return result;
    }
}