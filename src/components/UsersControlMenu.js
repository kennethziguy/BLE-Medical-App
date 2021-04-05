import React,{useState,useEffect} from 'react'
import { View, Text,Image } from 'react-native'
import {TouchableOpacity} from 'react-native-gesture-handler'
import {Divider,Avatar} from 'react-native-elements'
import NavigationOverlayMenu from '../components/NavigationOverlayMenu'
import {RemoteUserManagement} from "../model/UserManagement/RemoteUserManagement"
import {connect} from 'react-redux';
import {store_user_information,store_profile_picture} from '../redux/actions/UserDataStorageActions/actions'
import {MainUserManagement} from "../model/UserManagement/MainUserManagement"

function UsersControlMenu(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [visible, setVisible] = useState(false);
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)

    useEffect(()=>{
        setProfilePicture(props.profilePicture)
    },[props.profilePicture])
    return (
        <View style={{flexDirection:"row",width:"100%",justifyContent:"space-between",flex:1,marginTop:30}}>
              <NavigationOverlayMenu visible={visible} setVisible={setVisible} navigation={props.navigation}/>  
        <TouchableOpacity style={{alignSelf:"center",marginLeft:20}} onPress={()=>setVisible(!visible)}>
            <Image style={{width:31,height:21}} resizeMode="contain"
                source={require("../assets/icons/hamburger.png")}/>
        </TouchableOpacity>
       
       <View style={{alignSelf:"center",marginTop:-10}}>
            
            {userManager.getUserType() === "Patient"?
            <View style={{flexDirection:"row",justifyContent:"center"}} >
                    <Avatar
                        rounded
                        source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/dummy_profile_pic.png")}
                        containerStyle={{position:"relative",left:15}}
                        size={50}
                    />
                    <Avatar
                        rounded
                        source={require("../assets/icons/physician.png")}
                        size={50}
                    />
           
            </View>:remoteUserManager.hasRemoteUser() === true?
            <Avatar
                rounded
                source={remoteUserManager.getRemoteUser_profile_picture()}
                containerStyle={{marginBottom:20,alignSelf:"center",marginRight:35}}
                size={50}
                />:
                 <Avatar
                rounded
                source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/doctor.png")}
                containerStyle={{marginBottom:20,alignSelf:"center",marginRight:35}}
                size={50}
                />
            
            }
           
          
        
       </View>
       {
           userManager.getUserType() === "Patient"?
           <TouchableOpacity style={{alignSelf:"center",marginRight:20}} onPress={()=>props.navigation.navigate("DevicesScreen")}>
           <Image style={{width:42,height:36}}
           source={require("../assets/icons/device.png")} resizeMode="contain"/>
       </TouchableOpacity>:
        <View style={{alignSelf:"center",marginRight:20,marginTop:20}} />
        }
       
       
    </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    profilePicture:state.userDataStorageObject.profilePicture
 
})
export default  connect(mapStateToProps,{store_user_information,store_profile_picture})(UsersControlMenu)