import React,{useEffect} from 'react';
import { View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import AppScreens from './src/navigations';
import {Provider} from "react-redux";
import {store,persistor} from "./src/redux/index";
import { PersistGate } from 'redux-persist/integration/react'
import SplashScreen from 'react-native-splash-screen'
import * as Updates from 'expo-updates';


export default function App(props) {
    
  useEffect(()=>{
    SplashScreen.hide();
<<<<<<< HEAD
    
=======
    Updates.fetchUpdateAsync().then((data)=>{
      console.log("New update")
    }).catch((err)=>{
      console.log("update err",err)
    })
>>>>>>> d26e25b8425f326962bdd70f97f1d93b99823785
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



