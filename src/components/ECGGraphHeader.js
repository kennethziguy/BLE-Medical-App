import React,{useState} from 'react'
import {
    StyleSheet, Text, View,Image,
    ScrollView,FlatList,SafeAreaView,Pressable
  } from 'react-native';
  import { chooseSignalComputation } from '../redux/actions/SignalComputation/actions'
import {scale} from 'react-native-size-matters'
import {Divider,Avatar,ListItem} from 'react-native-elements'
import { MainUserManagement } from '../model/UserManagement/MainUserManagement';
import { RemoteUserManagement } from '../model/UserManagement/RemoteUserManagement';
import {store_user_information,store_profile_picture, set_selected_provider_img} from '../redux/actions/UserDataStorageActions/actions'
import {get_remote_user_data} from '../redux/actions/RemoteUserData/actions'
import {connect} from 'react-redux';
import { set_push_notification_data } from '../redux/actions/firebasePushNotificationsActions/actions';
import { TouchableOpacity } from 'react-native-gesture-handler';

 function ECGGraphHeader(props) {
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [providerImg,setProviderImg] = useState(props.selectedProviderImg)

    const userManager = new MainUserManagement(props.userProfile)
    const remoteUserManager = new RemoteUserManagement(props.remoteUser)

    const keyExtractor = (item, index) => index.toString()

    const renderItem = ({ item,index }) => (
     <TouchableOpacity  onPress={()=>{
      chooseSignalComputation(index)
    }}>
<View  style={{backgroundColor:index === props.signalType?"#8DC9AA":"white",borderRadius:10,margin:1,height:scale(30),width:scale(50)}}>
          <Text   allowFontScaling={true}   style={{fontSize:scale(10),flex:1,textAlign:"center",alignSelf:"center",textAlignVertical:'center'}}>{item}</Text>
      </View>
     </TouchableOpacity>
      
    )
     const {hasNoBackButton = false,hasNoProfilePic=false} = props

    return (
        <View style={{flexDirection:"row",alignItems:"center",paddingBottom:'1%'}}>
           {hasNoBackButton === true?<></>:<View style={{width:'22%',flexDirection:'row'}}>
              <Pressable style={{alignSelf:"center",position:'relative',top:scale(10),padding:scale(10),zIndex:1}} onPressOut={()=>props.navigation.goBack()}>
                    <Image style={{width:scale(32),marginLeft:'3%',height:scale(32),alignSelf:'center'}} source={require("../assets/icons/left-arrow.png")}/>
                </Pressable>
                <View style={[{width:'100%',alignContent:'center',alignItems:'center',alignSelf:'center',}]}>
                  <Image  source={require("../assets/icons/company.png")} resizeMode='contain' style={{marginLeft:'-25%',height:scale(77),width:'100%', }}/>
                  <Divider style={{height:scale(2),marginLeft:'3%',marginTop:'-5%',alignSelf:'flex-start',width:'80%',}}/>
              </View>
           </View> }

          <FlatList
          keyExtractor={keyExtractor}
          data={[
            "Raw",
            "Cartoony",
            "Smoothing",
            "Baseline",
            "Wavelet",
            "Medium"
            ]}
          horizontal= {true}
          renderItem={renderItem}
        style={{width: hasNoBackButton?'100%':'57.14%',marginTop:hasNoBackButton?'-2%':'3%',
                marginLeft:hasNoBackButton?0:scale(30),
                paddingRight:scale(100),
                paddingLeft:scale(20),marginBottom:hasNoBackButton?'5%':0}}
        />
          {
            hasNoProfilePic === false?  <View style={{flexDirection:"row",justifyContent:"flex-end",width:'14.29%'}}>
            {
              userManager.getUserType() === "Provider"? 
              <Avatar
              rounded
              source={remoteUserManager.getRemoteUser_profile_picture()}
              containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
              size='medium'
              />
             :
              <>
                <Avatar 
                 rounded
                 source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../assets/icons/dummy_profile_pic.png")}
                 containerStyle={{marginTop:scale(20)}}
                 size='medium'
                     />
                   {props.push_notification_action === "provider_watching"?
                   <Avatar 
                   rounded
                   source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../assets/icons/doctor.png")}
                   containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
                   size='medium'
                   />:<></>}
              </> 
            }
         </View>:<></>
          }
        </View>
    )
}


const mapStateToProps = state =>({
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    profilePicture: state.userDataStorageObject.profilePicture,
    selectedProviderImg:state.providerReducer.selectedProviderImg,
    signalType:state.signalCompuationReducer.signalType,
    push_notification_action:state.firebasePushNotificationDataReducer.push_notification_action,

  })
  export default connect(mapStateToProps,{
    store_user_information,
    get_remote_user_data,
    store_profile_picture,
    set_selected_provider_img,
    chooseSignalComputation,
    set_push_notification_data
  }
    )(ECGGraphHeader);
