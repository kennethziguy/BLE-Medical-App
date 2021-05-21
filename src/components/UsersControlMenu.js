import React,{useState,useEffect} from 'react'
import { View, Text,Image } from 'react-native'
import {TouchableOpacity} from 'react-native-gesture-handler'
import {Divider,Avatar} from 'react-native-elements'
import NavigationOverlayMenu from '../components/NavigationOverlayMenu'
import {RemoteUserManagement} from "../model/UserManagement/RemoteUserManagement"
import {connect} from 'react-redux';
import {store_user_information,store_profile_picture, set_selected_provider,set_selected_provider_img} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"
import { update_auth_state } from '../redux/actions/AuthActions/authActions'
import { update_selected_provider } from '../apis/centrePatient/CentrePatient'
import { scale } from 'react-native-size-matters'

function UsersControlMenu(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [visible, setVisible] = useState(false);
    const profilePicture = props.profilePicture;
    const selectedProvider = props.selectedProvider;
    const selectedProviderImg = props.selectedProviderImg;
    
    // console.log("selectedProvider",selectedProvider)
    // useEffect(()=>{
    //     if(Object.keys(selectedProvider).length > 0 ){
    //         update_selected_provider(props.token,selectedProvider.profile.country,selectedProvider.profile.zip_code,selectedProvider.aos_id)

    //     }
          
    // },[props.navigation])
    
    
    return (
        <View style={{flexDirection:"row",width:"100%",justifyContent:"space-between",flex:1,marginTop:scale(30)}}>
              <NavigationOverlayMenu visible={visible} setVisible={setVisible} navigation={props.navigation} setHelpMessageVisible={props.setHelpMessageVisible}/>  
        <TouchableOpacity style={{alignSelf:"center",marginLeft:scale(20)}} onPress={()=>setVisible(!visible)}>
            <Image style={{width:scale(36),height:scale(36)}} resizeMode="contain"
                source={require("../assets/icons/hamburger.png")}/>
        </TouchableOpacity>
       
       <View style={{alignSelf:"center",marginTop:scale(-10)}}>
            
            {userManager.getUserType() === "Patient"?
            <View style={{flexDirection:"row",justifyContent:"center"}} >
                    <Avatar
                        rounded
                        source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/dummy_profile_pic.png")}
                        containerStyle={{position:"relative",left:scale(15)}}
                        size={scale(50)}
                    />
                    <Avatar
                        rounded
                        source={ selectedProviderImg === undefined || selectedProviderImg === null || selectedProviderImg === "" || selectedProviderImg.length === 0? require("../assets/icons/doctor.png"):{uri:"data:image/png;base64," + selectedProviderImg}}
                        size={scale(50)}
                    />
           
            </View>:remoteUserManager.hasRemoteUser() === true?
            <Avatar
                rounded
                source={remoteUserManager.getRemoteUser_profile_picture()}
                containerStyle={{marginBottom:scale(20),alignSelf:"center",marginRight:scale(35)}}
                size={scale(50)}
                />:
                 <Avatar
                rounded
                source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/doctor.png")}
                containerStyle={{marginBottom:scale(20),alignSelf:"center",marginRight:scale(35)}}
                size={scale(50)}
                />
            
            }
           
          
        
       </View>
       {
           userManager.getUserType() === "Patient"?
           <TouchableOpacity style={{alignSelf:"center",marginRight:scale(20)}} onPress={()=>props.navigation.navigate("DevicesScreen")}>
           <Image style={{width:scale(36),height:scale(36)}}
           source={require("../assets/icons/device.png")} resizeMode="contain"/>
       </TouchableOpacity>:
        <View style={{alignSelf:"center",marginRight:scale(20),marginTop:scale(20)}} />
        }
       
       
    </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    profilePicture:state.userDataStorageObject.profilePicture,
    selectedProvider:state.userDataStorageObject.selectedProvider,
    selectedProviderImg:state.providerReducer.selectedProviderImg,
    token: state.authRespObject.token,
})
export default  connect(mapStateToProps,{store_user_information,store_profile_picture,set_selected_provider,update_auth_state,set_selected_provider_img})(UsersControlMenu)