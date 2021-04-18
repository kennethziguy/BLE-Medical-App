import React,{useState,useEffect} from 'react';
import MainNavigation from './MainNavigation';
import { NavigationContainer } from '@react-navigation/native';
import {connect} from "react-redux";
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import * as authMethods from '../apis//authentication/authentication'
import AuthScreens from './AuthNavigations'
import {set_selected_provider, store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import { get_user_notifications } from '../apis/userprofile/Profile';
import { AppState } from 'react-native';
import BackgroundTimer from 'react-native-background-timer';
import NetInfo from "@react-native-community/netinfo";
import { update_internet_state } from '../redux/actions/AppState/actions';
import { update_selected_provider } from '../apis/centrePatient/CentrePatient';

 function Index(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    
    
    useEffect(()=>{

        // console.log("props.session_token",props.session_token)
        //Check notifications
        // get_user_notifications(props.session_token)
        if(userManager.getUserType() === "Patient" && Object.keys(props.selectedProvider).length > 0){
            console.log("Navigation token:::::::::::::::::::::::::::::",props.selectedProvider.profile)
            update_selected_provider(props.session_token,props.selectedProvider.profile.country,props.selectedProvider.profile.zip_code,props.selectedProvider.aos_id)
        }
        const handleAppStateChange = (state)=>{
          
            if(state === "background"){
                console.log("<<<<<<<<<<<<<<<<<<<adding background notification check>>>>>>>>>>>>",state)
                BackgroundTimer.runBackgroundTimer(() => { 
                    get_user_notifications(props.session_token)
 
                },60000);

            }else if(state === "active"){
                console.log("<<<<<<<<<<<<<<<<<<<stopping background notification check>>>>>>>>>>>>",state)
                BackgroundTimer.stopBackgroundTimer();
            }
        }
        AppState.addEventListener("change", handleAppStateChange);
       
        NetInfo.fetch().then(networkState => {
            console.log("Connection type - ", networkState.type);
            console.log("Is connected? - ", networkState.isConnected);
            update_internet_state(networkState.isConnected)
          });
        //Check Internet state
        const unsuscribe =  NetInfo.addEventListener(networkState => {
            console.log("Connection type - ",networkState.type);
            console.log("Is connected? - ", networkState.isConnected);
                update_internet_state(networkState.isConnected)
            
           
            
          });
        
        return ()=>{AppState.removeEventListener("change",handleAppStateChange),unsuscribe()}
    },[props.navigation])
 
 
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
    })

export default connect(mapStateToProps,{update_auth_state,store_user_information,set_selected_provider})(Index);