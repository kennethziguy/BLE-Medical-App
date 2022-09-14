import React,{useState} from 'react'
import { View, Text,TouchableOpacity,ScrollView,Image,NativeModules,NativeEventEmitter } from 'react-native';
import {Divider,Overlay,Button} from 'react-native-elements'
import {get_invite_token, logout} from '../apis/authentication/authentication'
import {connect} from 'react-redux'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"
import {deviceIsConnected, setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import RNBackgroundFetch from "react-native-background-fetch";
import { scale } from 'react-native-size-matters';
import { diconnectFromDevice } from '../model/Utils/DeviceUtils';

 function NavigationOverlayMenu(props) {
    const [navigation,setNavigation] = useState(props.navigation)
    const [inviteToken,setInviteToken] = useState('')


    const toggleOverlay = () => {
      props.setVisible(!props.visible);
    };

 
    const userManager = new MainUserManagement(props.userProfile)


    
   

  
    return (
        <Overlay isVisible={props.visible} onBackdropPress={toggleOverlay}
    overlayStyle={[{position:"absolute",top:"10%",left:"5%",backgroundColor:"#43464B"},props.style]}>
    <ScrollView style={{flex:1}}>
    

    {/* {
        userManager.getUserType() === "Patient"  ? <TouchableOpacity onPress={()=>{
            if(props.connectedDevice === null)
                navigation.navigate("DevicesScreen")
            else if(props.connectedDevice !== null)
                navigation.navigate("ECGScreen")
            
            toggleOverlay()
        }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>ECG</Text>
    </TouchableOpacity>:<></>

    } */}

    {/* {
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
    

    } */}
    {/* {
        userManager.getUserType() === "Patient"? <TouchableOpacity onPress={()=>{
            navigation.navigate("Trends")
            toggleOverlay()
         }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Trends</Text>
        </TouchableOpacity>:<></>
    } */}
    {/* <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/> */}

    {/* {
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
    } */}
    
    {
        userManager.getUserType() === "Provider"?
        <>
        {/* <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/> */}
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
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Patient QR Codes</Text>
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
    
    {/* {userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientDashboardSettingsScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Settings</Text>
        </TouchableOpacity>: <></>} */}

    {userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientBiometricsScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Recorded Data</Text>
    </TouchableOpacity>: <></>}
    {userManager.getUserType() === "Patient"?
    <TouchableOpacity onPress={()=>{
        props.navigation.navigate('SavedFileScreen')
        props.setVisible(false);

    }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Data Snapshots</Text>
    </TouchableOpacity>:<></> }
    {userManager.getUserType() === "Patient"?
    <TouchableOpacity onPress={()=>{
        props.navigation.navigate('MyPatientAnomaliesScreen')
        props.setVisible(false);

    }}>
        <Text style={{fontSize:scale(22),padding:scale(8),color:"white"}}>Anomalies</Text>
    </TouchableOpacity>:<></> }
    <Divider style={{height:scale(2),marginRight:"70%",marginTop:scale(5)}}/>

    <TouchableOpacity onPress={()=>{
     
            return logout({session_token:props.token}).then((response)=>{
                if(userManager.getUserType() === "Patient"){
                  diconnectFromDevice(props.connectedDevice.id).then(()=>{
                    return RNBackgroundFetch.stop("com.transistorsoft.notificationfetch")
     
                  }).then((result)=>{
                      console.log("background value",result)
                  }).catch((err)=>{
                      console.log("stop background err",err)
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
        // console.log("NavigationOverlayMenu",props)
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