import React,{useState,useEffect} from 'react';
import MainNavigation from './MainNavigation';
import { NavigationContainer } from '@react-navigation/native';
import {connect} from "react-redux";
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import * as authMethods from '../apis//authentication/authentication'
import AuthScreens from './AuthNavigations'
import {set_selected_provider, store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import {addDevice,deviceIsConnected,setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import * as DeviceUtils from '../model/Utils/DeviceUtils'
import NetInfo from "@react-native-community/netinfo";
import { update_internet_state } from '../redux/actions/AppState/actions';
import { update_selected_provider } from '../apis/centrePatient/CentrePatient';
import RNBackgroundFetch from "react-native-background-fetch";
import { AppRegistry } from 'react-native';
import { Platform } from 'react-native';

 function Index(props) {
    const userManager = new MainUserManagement(props.userProfile);

    useEffect(()=>{

        if(userManager.getUserType() === "Patient" && Object.keys(props.selectedProvider).length > 0){
            // console.log("Navigation token:::::::::::::::::::::::::::::",props.selectedProvider)
            update_selected_provider(props.session_token,props.selectedProvider.country,props.selectedProvider.zip_code,props.selectedProvider.aos_id)
        }
        if(props.auth_state === false){
            RNBackgroundFetch.stop("com.transistorsoft.notificationfetch")

        }
        
        NetInfo.fetch().then(networkState => {
            console.log("Connection type - ", networkState.type);
            console.log("Is connected? - ", networkState.isConnected);
            update_internet_state(networkState.isConnected)
          });
        //Check Internet state
        const unsuscribe =  NetInfo.addEventListener(networkState => {
            update_internet_state(networkState.isConnected) 
          });
        
        return ()=>{
            unsuscribe()}
    },[])
 
 
    useEffect(()=>{
        if(userManager.getUserType() === "Patient" && props.auth_state === false && props.isDeviceConnected === true){
            DeviceUtils.diconnectFromDevice(props.connectedDevice.id)
            if(Platform.OS === "android")AppRegistry.cancelHeadlessTask(0,"batch_upload")

        }
    },[props.auth_state])

    return (
        <NavigationContainer>
                {props.auth_state === true ?<MainNavigation/>:<AuthScreens/>}
        </NavigationContainer>
    )
}

const mapStateToProps = (state) =>({
    userProfile:state.userDataStorageObject.userProfile,
    auth_state : state.authRespObject.auth_state,
    session_token: state.authRespObject.token,
    selectedProvider:state.userDataStorageObject.selectedProvider,
    isDeviceConnected:state.devicesObject.isDeviceConnected,
    connectedDevice:state.devicesObject.connectedDevice,
    })

export default connect(mapStateToProps,{
    update_auth_state,
    store_user_information,
    set_selected_provider,
    setConnectedDevice,
    deviceIsConnected
})(Index);