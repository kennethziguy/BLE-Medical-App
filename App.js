import React from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppScreens from './src/navigations';
import {Provider} from "react-redux";
import {store,persistor} from "./src/redux/index";
import { PersistGate } from 'redux-persist/integration/react'






export default function App() {
    

    return (
            <Provider store={store}>
                <PersistGate loading={null} persistor={persistor}>
                    <View style={{flex:1}}>
                       <AppScreens/>   
                    </View>
                </PersistGate>
               
            </Provider>
    )
}



