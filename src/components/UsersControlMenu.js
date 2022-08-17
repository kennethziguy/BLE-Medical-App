import React,{useState,useEffect} from 'react'
import { View, Text,Image } from 'react-native'
import {TouchableOpacity} from 'react-native-gesture-handler'
import {Divider,Avatar,Badge} from 'react-native-elements'
import NavigationOverlayMenu from '../components/NavigationOverlayMenu'
import {RemoteUserManagement} from "../model/UserManagement/RemoteUserManagement"
import {connect} from 'react-redux';
import {store_user_information,store_profile_picture, set_selected_provider,set_selected_provider_img} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"
import { update_auth_state } from '../redux/actions/AuthActions/authActions'
import { update_selected_provider } from '../apis/centrePatient/CentrePatient'
import { scale } from 'react-native-size-matters'
import { set_push_notification_data } from '../redux/actions/firebasePushNotificationsActions/actions'

function UsersControlMenu(props) {
    const [visible, setVisible] = useState(false);

    const userManager = new MainUserManagement(props.userProfile)
    const remoteUserManager = new RemoteUserManagement(props.remoteUser)
 
    const profilePicture = props.profilePicture;
    const selectedProvider = props.selectedProvider;
    const selectedProviderImg = props.selectedProviderImg;
    
    
    return (
        <View style={[{flexDirection:"row",width:"100%",justifyContent:"space-between",flex:1,marginTop:scale(-20)},props.style]}>
              <NavigationOverlayMenu visible={visible} setVisible={setVisible} navigation={props.navigation} setHelpMessageVisible={props.setHelpMessageVisible}/>  
        <TouchableOpacity style={{alignSelf:"center",marginLeft:scale(20)}} onPress={()=>setVisible(!visible)}>
            <Image style={{width:scale(30),height:scale(30),marginTop:scale(20)}} resizeMode="contain"
                source={require("../assets/icons/hamburger.png")}/>
        </TouchableOpacity>
       
       <View style={{alignSelf:"center",marginTop:scale(-10)}}>
            
            {userManager.getUserType() === "Patient"?
            <View style={{flexDirection:"column",justifyContent:"center"}} >
                    <View style={{flexDirection:"row",justifyContent:"center"}} >
                    <TouchableOpacity onPress={()=>props.navigation.navigate("PatientProfileScreen")}>
                    <Avatar
                        rounded
                        source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/dummy_profile_pic.png")}
                        containerStyle={{position:"relative",left:scale(1)}}
                        size={scale(50)}
                    />
                    </TouchableOpacity>
                   {props.push_notification_action === "provider_watching"? <Avatar
                        rounded
                        source={ selectedProviderImg === undefined || selectedProviderImg === null || selectedProviderImg === "" || selectedProviderImg.length === 0? require("../assets/icons/doctor.png"):{uri:"data:image/png;base64," + selectedProviderImg}}
                        size={scale(50)}
                        containerStyle={{}}
                    />:<></>}
                    </View>
                    
           
            </View>:remoteUserManager.hasRemoteUser() === true?
            <View style={{flexDirection:"column",justifyContent:"center",marginTop:scale(30)}}> 
                <Text style={{color:"#CCFFE5",fontSize:scale(20),marginTop:scale(25),marginBottom:scale(-5),marginLeft:scale(-30),justifyContent:"center",alignSelf:"center",}}>Patient</Text>

                <Avatar
                    rounded
                    source={remoteUserManager.getRemoteUser_profile_picture()}
                    containerStyle={{marginBottom:scale(25),marginTop:scale(5),alignSelf:"center",marginRight:scale(35)}}
                    size={scale(50)}
                    />
            </View>:
                 <Avatar
                rounded
                source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/doctor.png")}
                containerStyle={{marginBottom:scale(-10),alignSelf:"center",marginRight:scale(0)}}
                size={scale(50)}
                />
            
            }
           
          
        
       </View>
       {
           userManager.getUserType() === "Patient"?
           <TouchableOpacity style={{alignSelf:"center",marginRight:scale(20),marginTop:scale(15)}} onPress={()=>props.navigation.navigate("DevicesScreen")}>
           <Image style={{width:scale(36),height:scale(36)}}
           source={require("../assets/icons/device.png")} resizeMode="contain"/>
       </TouchableOpacity>:
        <></>
        }
         {
           userManager.getUserType() === "Provider"?
       <TouchableOpacity style={{alignSelf:"center",marginRight:scale(10),marginTop:scale(15)}} onPress={()=>props.navigation.navigate("UnreadNotificationsScreen")}>
                <NotificationBadge/>
        </TouchableOpacity>:<></>}
       
    </View>
    )
}

function NotificationBadge(){
    return(
        <View style={{paddingTop:'2%',}}>
            <Avatar
                rounded
                source={require('../assets/icons/notificationBadge.png')}
                size={30}
            />

            <Badge
                status="error"
                containerStyle={{ position: 'absolute', top: -4, right: -4 }}
                value={2}
            />
     </View>

    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    profilePicture:state.userDataStorageObject.profilePicture,
    selectedProvider:state.userDataStorageObject.selectedProvider,
    selectedProviderImg:state.providerReducer.selectedProviderImg,
    token: state.authRespObject.token,
    push_notification_action:state.firebasePushNotificationDataReducer.push_notification_action,
})
export default  connect(mapStateToProps,{store_user_information,
    store_profile_picture,
    set_selected_provider,
    update_auth_state,
    set_selected_provider_img,
    set_push_notification_data
})(UsersControlMenu)