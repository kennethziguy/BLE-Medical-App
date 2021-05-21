import React,{useState} from 'react'
import { View, Text,TouchableOpacity,ScrollView,Image,NativeModules,NativeEventEmitter } from 'react-native';
import {Divider,Overlay,Button} from 'react-native-elements'
import {get_invite_token, logout} from '../apis/authentication/authentication'
import {connect} from 'react-redux'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"
import {deviceIsConnected, setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import BleManager from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';
import BackgroundTimer from "react-native-background-timer"
import * as BackgroundFetch from 'expo-background-fetch';
import * as TaskManager from 'expo-task-manager';
import RNBackgroundFetch from "react-native-background-fetch";
import { scale } from 'react-native-size-matters';

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

 function NavigationOverlayMenu(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [navigation,setNavigation] = useState(props.navigation)
    const [inviteToken,setInviteToken] = useState('')
    
    const toggleOverlay = () => {
      props.setVisible(!props.visible);
    };


    
   

  
    return (
        <Overlay isVisible={props.visible} onBackdropPress={toggleOverlay}
    overlayStyle={[{position:"absolute",top:"10%",left:"5%",backgroundColor:"#43464B"},props.style]}>
    <ScrollView style={{flex:1}}>
    

    {
        userManager.getUserType() === "Patient"  ? <TouchableOpacity onPress={()=>{
            if(props.connectedDevice === null)
                navigation.navigate("DevicesScreen")
            else if(props.connectedDevice !== null)
                navigation.navigate("ECGScreen")
            
            toggleOverlay()
        }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>ECG</Text>
    </TouchableOpacity>:<></>

    }

    {
        userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("Dashboard")
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Dashboard</Text>
         </TouchableOpacity>
         :
         <TouchableOpacity onPress={()=>{
            navigation.navigate("ProviderDashboardScreen")
            toggleOverlay()
         }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Dashboard</Text>
        </TouchableOpacity>
    

    }
    {
        userManager.getUserType() === "Patient"? <TouchableOpacity onPress={()=>{
            navigation.navigate("Trends")
            toggleOverlay()
         }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Trends</Text>
        </TouchableOpacity>:<></>
    }
    <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/>

    {
        userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientProfileScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Profile</Text>
        </TouchableOpacity>
        :<TouchableOpacity onPress={()=>{
            navigation.navigate("ProviderProfileScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Profile</Text>
        </TouchableOpacity>
    }
    
    {
        userManager.getUserType() === "Provider"?
        <>
        <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/>
        <TouchableOpacity onPress={()=>{
            const token = get_invite_token({session_token:props.token,requested_user_type:userManager.getUserType() === "Provider"? "patient":"provider"});
            token.then((token)=>{
                if(typeof token === "string"){
                    navigation.navigate("QRCodeGeneratorScreen",{invite_token: token});
                }else{
                    //No token generated
                }
            })
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>QR Code </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={()=>{
            
            navigation.navigate("ProviderServiceRequestScreen");   
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Service Request</Text>
        </TouchableOpacity>
        </>
        :<></>
    }
    
    {userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientDashboardSettingsScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Settings</Text>
        </TouchableOpacity>: <></>}

    {userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientBiometricsScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Recorded Data</Text>
    </TouchableOpacity>: <></>}

    <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/>

    <TouchableOpacity onPress={()=>{
        
        logout({session_token:props.token}).then((response)=>{
            if(userManager.getUserType() === "Patient"){
               return  BleManager.refreshCache(props.connectedDevice.id).then((peripheralInfo)=>{
                         return BleManager.disconnect(props.connectedDevice.id).then(()=>{
                        bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                        bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                        bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
                        BackgroundTimer.stopBackgroundTimer()
                       return BackgroundService.stop()
                      }).then(()=>{
                          return RNBackgroundFetch.stop("com.transistorsoft.notificationfetch")
                      }).catch((err)=>{
                        console.log("Disconnecting the device error",err)
                        deviceIsConnected(true)
                      })
                        }).catch((err)=>{
                          console.log("refresh cache errr",err)
                          deviceIsConnected(true)
                        })
                      
            }
        }).finally(()=>{
            toggleOverlay()
        })
        
    }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Logoff</Text>
    </TouchableOpacity>
    <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/>

    <TouchableOpacity onPress={()=>{
        console.log("NavigationOverlayMenu",props)
        props.setHelpMessageVisible(true)
        props.setVisible(false);
    }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Help</Text>
    </TouchableOpacity> 
    </ScrollView>
</Overlay>
    )
}
const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    connectedDevice: state.devicesObject.connectedDevice,

})
export default connect(mapStateToProps,{store_user_information,update_auth_state,setConnectedDevice})(NavigationOverlayMenu)