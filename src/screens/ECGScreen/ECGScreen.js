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
import ECGGraphHeader from '../../components/ECGGraphHeader';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { snapSignalToFile } from '../../model/ShareData/SnapPVC';
import { store } from '../../redux';


const bleSignalBridge =  new BLESignalProcessingBridge()



function HorizontalMetrics(props) {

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
  
    return (
      <View style={styles.container}>
      
      <SafeAreaView style={{flex:1}}>
      <ScrollView contentContainerStyle={{height:"100%"}}>
       <ECGGraphHeader navigation={props.navigation}/>
        <View style={{width:'100%',flexDirection:"row",justifyContent:'center'}}>
          <Text style={{fontSize:scale(26),color:"#8DC9AA",padding:"1.5%",textAlign:"center",justifyContent:"center"}}>ECG</Text>
          {userManager.getUserType() === 'Patient'?<TouchableOpacity style={{padding:"1.5%",marginTop:scale(5)}} onPress={()=>{
            snapSignalToFile(store.getState().signalCompuationReducer.ECGSignalComputationBridge.getCurrent5sRawData()).then(()=>{
              console.log("saving snapshot passed )))))))))))))))))")
            }).catch((err)=>{
              console.log("saving snapshot failed )))))))))))))))))",err)
            })
          }}>
          <Image source={require("../../assets/icons/snapshot.png")} resizeMode='contain' style={{alignSelf:"center",width:scale(15),height:scale(15)}}/>
          </TouchableOpacity>
          :<></>}
        </View>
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
