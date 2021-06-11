import React,{useEffect} from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppScreens from './src/navigations';
import {Provider} from "react-redux";
import {store,persistor} from "./src/redux/index";
import { PersistGate } from 'redux-persist/integration/react'
import SplashScreen from 'react-native-splash-screen'
import * as Updates from 'expo-updates';



if(__DEV__) {
  import('./reactotron').then(() => console.log('Reactotron Configured'))
}

export default function App(props) {
    
  useEffect(()=>{
    SplashScreen.hide();

    Updates.fetchUpdateAsync().then((data)=>{

      alert("New phone update")
      console.log("New update")
    }).catch((err)=>{
      console.log("update err",err)
    })
  },[])

    return (
            <Provider store={store} >
                <PersistGate loading={null} persistor={persistor}>
                    <View style={{flex:1,backgroundColor:"black"}}>
                       <AppScreens/>   
                    </View>
                </PersistGate>
               
            </Provider>
    )
}



