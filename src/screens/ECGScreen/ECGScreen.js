import React, {
    useState,
    useEffect,
    memo
  } from 'react';
  import {
    StyleSheet, Text, View,Image,
    ScrollView,FlatList,SafeAreaView,Pressable
  } from 'react-native';
import {connect} from 'react-redux';
import {BLESignalProcessingBridge, BLESignalProcessingBridgeConstants} from '../../model/SignalComputation/BLESignalProcessingBridge'
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions'
import ECGChart from '../../components/ECGGraph';
import ProviderECGGraph from '../../components/ProviderECGGraph'
import {Divider,Avatar,ListItem} from 'react-native-elements'
import {store_user_information,store_profile_picture, set_selected_provider_img} from '../../redux/actions/UserDataStorageActions/actions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../ScreenOrientations';
import {scale} from 'react-native-size-matters'
import {useToast} from 'native-base'
import { chooseSignalComputation } from '../../redux/actions/SignalComputation/actions';


const bleSignalBridge =  new BLESignalProcessingBridge()



function HorizontalMetrics(props) {

console.log("re rendering +++++++++++")
  const userManager = new MainUserManagement(props.userProfile)
  const remoteUserManager = new RemoteUserManagement(props.remoteUser)


  const [runningState,setRunningState] = useState(false);
  const [visible, setVisible] = useState(false);
  const [secondaryProfilePicture,setSecondaryProfilePicture] = useState('')
  const [profilePicture,setProfilePicture] = useState(props.profilePicture)
  const [providerImg,setProviderImg] = useState(props.selectedProviderImg)
  const [selectedFilter,setSelectedFilter] = useState(BLESignalProcessingBridgeConstants.RAW_SIGNAL)


  const toast = useToast()
  

  const toggleOverlay = () => {
    setVisible(!visible);
  };
  
   
  useEffect(() => {

    const subscribe = props.navigation.addListener('focus', () => {
      
      LockOrientationInLandscape()      
    });
    
    const unsubscribe = props.navigation.addListener('blur', () => {
      LockOrientationToPortrait()
      
    });

   
    return ()=>{subscribe,unsubscribe};
  }, [props.navigation]);

  // useEffect(()=>{
  //   if(userManager.getUserType() === "Patient" && props.connectedToDevice === false ){
  //       displayAlertMessage("The device was suddenly disconnected","Make sure it is on and fully charged!","info")
  //   }
  // },[props.connectedToDevice])


  // function displayAlertMessage(text1 = "",text2 = "",type = ""){
  //   toast.show({
  //     title: text1,
  //     description:text2,
  //     id:Date.now(),
  //     placement:"top",
  //     status:type,
  //     style:{
  //       width:"100%",
  //       alignSelf:"center"
  //     }
  //   })
  // }
  const keyExtractor = (item, index) => index.toString()

  const renderItem = ({ item,index }) => (
   
     <ListItem bottomDivider containerStyle={{backgroundColor:index === props.signalType?"#8DC9AA":"white",borderRadius:10,margin:1}} onPress={()=>{
       chooseSignalComputation(index)
     }}>
       <ListItem.Content>
         <ListItem.Title style={{fontSize:scale(10),textAlign:"center",alignSelf:"center"}}>{item}</ListItem.Title>
       </ListItem.Content>
     </ListItem>
   )
   
   function EntryComponent(){
    return(
      <View style={styles.container}>
      
    <SafeAreaView style={{flex:1}}>
    <ScrollView contentContainerStyle={{height:"100%"}}>
      <View style={{flexDirection:"row",alignItems:"center"}}>
        <Pressable style={{alignSelf:"center",padding:scale(50),paddingRight:scale(10),zIndex:1}} onPressOut={()=>props.navigation.goBack()}>
              <Image style={{width:scale(30),height:scale(32)}} source={require("../../assets/icons/left-arrow.png")}/>
          </Pressable>
          <View style={[{flex:1,marginBottom:scale(20),marginLeft:scale(-20)}]}>
            <Image  source={require("../../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(77),width:scale(224),marginLeft:scale(50) }}/>
            <Divider style={{height:scale(2),marginRight:scale(30),marginLeft:scale(30)}}/>
        </View>
        <FlatList
        keyExtractor={keyExtractor}
        data={[
          "Raw",
          "Cartoony",
          "Smoothing"
          ]}
        horizontal= {true}
        renderItem={renderItem}
      style={{flex:scale(5),marginTop:scale(5),marginLeft:scale(30),paddingRight:scale(100),paddingLeft:scale(20)}}
      />
          <View style={{flexDirection:"row",justifyContent:"flex-end",flex:1}}>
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
                  source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../../assets/icons/dummy_profile_pic.png")}
                  containerStyle={{marginTop:scale(20)}}
                  size='medium'
                      />
                <Avatar 
                    rounded
                    source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../../assets/icons/doctor.png")}
                    containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
                    size='medium'
                    />
               </> 
             }
          </View>
      </View>
      <Text style={{fontSize:scale(26),color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}>ECG</Text>
      <View style={{flex:10,width:"100%",margin:scale(5)}}>
        {
          userManager.getUserType() === "Provider" || userManager.getUserType() === "Nurse"?
          <ProviderECGGraph navigation={props.navigation} selectedFilter={selectedFilter} bleSignalBridge={bleSignalBridge} /> :<ECGChart  navigation={props.navigation} token={props.token} selectedFilter={selectedFilter} />
        }
      </View>
      </ScrollView>
    </SafeAreaView>
     

  </View>
    )
   }
 
   const EntryComponentMemo = memo(EntryComponent)
    return (
      <View style={styles.container}>
      
      <SafeAreaView style={{flex:1}}>
      <ScrollView contentContainerStyle={{height:"100%"}}>
        <View style={{flexDirection:"row",alignItems:"center"}}>
          <Pressable style={{alignSelf:"center",padding:scale(50),paddingRight:scale(10),zIndex:1}} onPressOut={()=>props.navigation.goBack()}>
                <Image style={{width:scale(30),height:scale(32)}} source={require("../../assets/icons/left-arrow.png")}/>
            </Pressable>
            <View style={[{flex:1,marginBottom:scale(20),marginLeft:scale(-20)}]}>
              <Image  source={require("../../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(77),width:scale(224),marginLeft:scale(50) }}/>
              <Divider style={{height:scale(2),marginRight:scale(30),marginLeft:scale(30)}}/>
          </View>
          <FlatList
          keyExtractor={keyExtractor}
          data={[
            "Raw",
            "Cartoony",
            "Smoothing"
            ]}
          horizontal= {true}
          renderItem={renderItem}
        style={{flex:scale(5),marginTop:scale(5),marginLeft:scale(30),paddingRight:scale(100),paddingLeft:scale(20)}}
        />
            <View style={{flexDirection:"row",justifyContent:"flex-end",flex:1}}>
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
                    source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../../assets/icons/dummy_profile_pic.png")}
                    containerStyle={{marginTop:scale(20)}}
                    size='medium'
                        />
                  <Avatar 
                      rounded
                      source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../../assets/icons/doctor.png")}
                      containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
                      size='medium'
                      />
                 </> 
               }
            </View>
        </View>
        <Text style={{fontSize:scale(26),color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}>ECG</Text>
        <View style={{flex:10,width:"100%",margin:scale(5)}}>
          {
            userManager.getUserType() === "Provider" || userManager.getUserType() === "Nurse"?
            <ProviderECGGraph navigation={props.navigation} selectedFilter={selectedFilter} bleSignalBridge={bleSignalBridge} /> :<ECGChart  navigation={props.navigation} token={props.token} selectedFilter={selectedFilter} />
          }
        </View>
        </ScrollView>
      </SafeAreaView>
       
  
    </View>
    );
    
  }
  
  const styles = StyleSheet.create({
    scrollViewContainer: {
      height: scale(360),
      backgroundColor: '#fff',
    },
    container: {
      flex: 1,
      backgroundColor: 'black',
     
    
    },
  });

  const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
    userProfile:state.userDataStorageObject.userProfile,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    token: state.authRespObject.token,
    profilePicture: state.userDataStorageObject.profilePicture,
    selectedProviderImg:state.providerReducer.selectedProviderImg,
    signalType:state.signalCompuationReducer.signalType

  })
  export default connect(mapStateToProps,{
    setConnectedDevice,
    store_user_information,
    get_remote_user_data,
    update_auth_state,
    store_profile_picture,
    set_selected_provider_img,
    chooseSignalComputation
  }
    )(HorizontalMetrics);
