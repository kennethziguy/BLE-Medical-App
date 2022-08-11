import React,{useEffect} from 'react';
import { Platform, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppScreens from './src/navigations';
import {Provider} from "react-redux";
import {store,persistor} from "./src/redux/index";
import { PersistGate } from 'redux-persist/integration/react'
import SplashScreen from 'react-native-splash-screen'
import * as Updates from 'expo-updates';
import { extendTheme, NativeBaseProvider } from "native-base";
import {setJSExceptionHandler, getJSExceptionHandler,setNativeExceptionHandler} from 'react-native-exception-handler';
import Bugfender from '@bugfender/rn-bugfender'
import Config from 'react-native-config'
import { preventTimingAttacks } from './src/utils';


if(__DEV__) {
  import('./reactotron').then(() => console.log('Reactotron Configured'))
}
Bugfender.init(Config.BUGFENDER_APP_KEY);


export default function App() {
  useEffect(()=>{
    SplashScreen.hide();

  },[])

  useEffect(()=>{ //Catch JS errors in  production
      setJSExceptionHandler((error, isFatal) => {

        if(isFatal){
          Bugfender.sendCrash(`Fatal Error`, error);

        }else{
          Bugfender.e(`Error:`, error);

        }
      
      
            // Creating issues 
      
      },false);
      Bugfender.enableCrashReporting()
      Bugfender.enableLogcatLogging();
      Bugfender.enableUIEventLogging()

      
  },[])
  useEffect(()=>{ // Catch Native Errors in production

    setNativeExceptionHandler((exceptionString) => {
      Bugfender.sendCrash(`Native ${Platform.OS} Error`,exceptionString);
    })

  },[])

    return (
      <NativeBaseProvider >
            <Provider store={store} >
                <PersistGate loading={null} persistor={persistor}>
                    <View style={{flex:1,backgroundColor:"black"}}>
                       <AppScreens/>   
                    </View>
                </PersistGate>
               
            </Provider>
        </NativeBaseProvider>
           
    )
}



