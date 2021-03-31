import React,{useState} from 'react'
import { View, Text,TouchableOpacity,ScrollView } from 'react-native';
import {Divider,Overlay} from 'react-native-elements'
import {logout} from '../apis/authentication/authentication'
import {connect} from 'react-redux'
import {store_user_information} from '../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"
import {setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { Platform } from 'react-native';

 function NavigationOverlayMenu(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [navigation,setNavigation] = useState(props.navigation)
    console.log("NavigationOverlayMenu: props",)
    const toggleOverlay = () => {
      props.setVisible(!props.visible);
    };
  
    return (
        <Overlay isVisible={props.visible} onBackdropPress={toggleOverlay}
    overlayStyle={[{position:"absolute",top:"10%",left:"5%",height:250,width:253,backgroundColor:"#43464B"},props.style]}>
    <ScrollView style={{flex:1}}>

    {
        userManager.getUserType() === "Patient"  ? <TouchableOpacity onPress={()=>{
            if(props.connectedDevice === null)
                navigation.navigate("DevicesScreen")
            else if(props.connectedDevice !== null)
                navigation.navigate("ECGScreen")
            
            toggleOverlay()
        }}>
        <Text style={{fontSize:22,padding:8,color:"white"}}>ECG</Text>
    </TouchableOpacity>:<></>

    }

    {
        userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("DashboardScreens")
            toggleOverlay()
        }}>
            <Text style={{fontSize:22,padding:8,color:"white"}}>Dashboard</Text>
         </TouchableOpacity>
         :
         <TouchableOpacity onPress={()=>{
            navigation.navigate("ProviderDashboardScreen")
            toggleOverlay()
         }}>
        <Text style={{fontSize:22,padding:8,color:"white"}}>Dashboard</Text>
        </TouchableOpacity>
    

    }
    {
        userManager.getUserType() === "Patient"? <TouchableOpacity onPress={()=>{
            navigation.navigate("Trends")
            toggleOverlay()
         }}>
            <Text style={{fontSize:22,padding:8,color:"white"}}>Trends</Text>
        </TouchableOpacity>:<></>
    }
    <Divider style={{height:2,marginRight:"70%",marginTop:5}}/>

    {
        userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientProfileScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:22,padding:8,color:"white"}}>Profile</Text>
        </TouchableOpacity>
        :<TouchableOpacity onPress={()=>{
            navigation.navigate("ProviderProfileScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:22,padding:8,color:"white"}}>Profile</Text>
        </TouchableOpacity>
    }
    
    {userManager.getUserType() === "Patient"?
        <TouchableOpacity onPress={()=>{
            navigation.navigate("PatientDashboardSettingsScreen");
            toggleOverlay()
        }}>
            <Text style={{fontSize:22,padding:8,color:"white"}}>Settings</Text>
        </TouchableOpacity>: <></>}

    <Divider style={{height:2,marginRight:"70%",marginTop:5}}/>

    <TouchableOpacity onPress={()=>{
        logout({session_token:props.token}).then((response)=>{
            if(response.logout_succeeded === true){
                update_auth_state(false,response.previous_token)
            }
        }).finally(()=>{
            toggleOverlay()
        })
        
    }}>
        <Text style={{fontSize:22,padding:8,color:"white"}}>Logoff</Text>
    </TouchableOpacity>
    <Divider style={{height:2,marginRight:"70%",marginTop:5}}/>

    <TouchableOpacity>
        <Text style={{fontSize:22,padding:8,color:"white"}}>Help</Text>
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