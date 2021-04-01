import React,{useState,useEffect} from 'react';
import MainNavigation from './MainNavigation';
import { NavigationContainer } from '@react-navigation/native';
import {connect} from "react-redux";
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import * as authMethods from '../apis//authentication/authentication'
import AuthScreens from './AuthNavigations'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from '../model/UserManagement/MainUserManagement'
import { get_user_notifications } from '../apis/userprofile/Profile';
import { AppState } from 'react-native';
import BackgroundTimer from 'react-native-background-timer';

    let hasCheckedToken = false
 function Index(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    
    useEffect(()=>{

        // Check authentication state
        // if(hasCheckedToken === false){
        //     authMethods.check_token_session({session_token: props.session_token})
        //     hasCheckedToken = true;

        // }else{
        //     setInterval(()=>{
    
        //         authMethods.check_token_session({session_token: props.session_token})
        //     },900000)
        // }

        // //Check Notifications
        // setInterval(()=>{
        //     get_user_notifications(props.session_token);
        // },600000)

        // const handleAppStateChange = (state)=>{
        //     console.log("<<<<<<<<<<<<<<<<<<<State>>>>>>>>>>>>",state)
        //     if(state === "background"){
        //         BackgroundTimer.runBackgroundTimer(() => { 
        //             get_user_notifications(props.session_token)
 
        //         },60000);

        //     }else if(state === "active"){
        //         BackgroundTimer.stopBackgroundTimer();
        //     }
        // }
        // AppState.addEventListener("change", handleAppStateChange);
       
        
        // return ()=>AppState.removeEventListener("change",handleAppStateChange)
    },[props.navigation])
   
    console.log("Navigation auth state",props.auth_state  )
    console.log("Navigation getUserType",userManager.getUserType()  )
 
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
    })

export default connect(mapStateToProps,{update_auth_state,store_user_information})(Index);