import React,{useState,useEffect} from 'react';
import MainNavigation from './MainNavigation';
import { NavigationContainer } from '@react-navigation/native';
import {connect} from "react-redux";
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import * as authMethods from '../authentication/authentication'
import AuthScreens from './AuthNavigations'


    let hasCheckedToken = false
 function Index(props) {

    
    useEffect(()=>{

        if(hasCheckedToken === false){
            authMethods.check_token_session({session_token: props.session_token})
            hasCheckedToken = true;

        }else{
            setInterval(()=>{
    
                authMethods.check_token_session({session_token: props.session_token})
            },900000)
        }
        
    },[props.navigation])
   
 
    return (
        <NavigationContainer>
                {props.auth_state === true?<MainNavigation/>:<AuthScreens/>}
        </NavigationContainer>
    )
}

const mapStateToProps = (state) =>({
    auth_state : state.authRespObject.auth_state,
    session_token: state.authRespObject.token,
    })

export default connect(mapStateToProps,{update_auth_state})(Index);