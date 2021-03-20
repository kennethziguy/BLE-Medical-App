import React, {
    useState,
    useEffect,
  } from 'react';
  import {
    StyleSheet, Text, View,Image,
    ScrollView
  } from 'react-native';
import { BLESupport } from '../../model/BLEUtils/BLESupport';
import * as ScreenOrientation from 'expo-screen-orientation';
import {connect} from 'react-redux';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions'
import ECGChart from '../../components/ECGGraph';
import { TouchableOpacity } from 'react-native-gesture-handler';
import ProviderECGGraph from '../../components/ProviderECGGraph'
import {Divider,Avatar,Overlay} from 'react-native-elements'
import CompanySignatureComponent from '../../components/CompanySignatureComponent';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"





function HorizontalMetrics(props) {
  const [runningState,setRunningState] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bleSupport,setBleSupport] = useState(new BLESupport())
  const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
  const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))

  const toggleOverlay = () => {
    setVisible(!visible);
  };
  
   
  useEffect(() => {

    const subscribe = props.navigation.addListener('focus', () => {
      
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).then().catch()
      
    });
    
    const unsubscribe = props.navigation.addListener('blur', () => {
      bleSupport.destroyBLE();
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT).then().catch()
      
    });

   
    return ()=>{subscribe,unsubscribe};
  }, [props.navigation]);

    
   
  
    return (
      <View style={styles.container}>
        <ScrollView contentContainerStyle={{height:"100%"}}>
          <View style={{flexDirection:"row",alignItems:"center"}}>
              <TouchableOpacity style={{alignSelf:"center",marginLeft:20}} onPress={()=>props.navigation.goBack()}>
                  <Image style={{width:40,height:32}} source={require("../../assets/icons/left-arrow.png")}/>
              </TouchableOpacity>
            <View style={{marginLeft:20,marginRight:5}}>
              <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{width:"100%"}} />
              <Divider style={{height:2,width:150}}/>
            </View>
              <View style={{flexDirection:"row",justifyContent:"flex-end",flex:1}}>
                 {
                   userManager.getUserType() === "Provider"? 
                   <Avatar
                   rounded
                   source={remoteUserManager.getRemoteUser_profile_picture()}
                   containerStyle={{marginTop:20,marginStart:-20}}
                   size='medium'
                   />
                  :
                   <>
                     <Avatar
                      rounded
                      source={require("../../assets/icons/stuart.png")}
                      containerStyle={{marginTop:20}}
                      size='medium'
                          />
                    <Avatar
                        rounded
                        source={require("../../assets/icons/physician.png")}
                        containerStyle={{marginTop:20,marginStart:-20}}
                        size='medium'
                        />
                   </>
                 }
              </View>
          </View>
          <Text style={{fontSize:26,color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}>ECG</Text>
          <View style={{flex:10,width:"100%",margin:10}}>
            {
              userManager.getUserType() === "Provider" || userManager.getUserType() === "Nurse"?
              <ProviderECGGraph navigation={props.navigation} /> :<ECGChart  navigation={props.navigation} token={props.token}/>
            }
          </View>
           <CompanySignatureComponent style={{marginTop:5,flex:0}}/>
          </ScrollView>
         

      </View>
    );
  }
  
  const styles = StyleSheet.create({
    scrollViewContainer: {
      height: 360,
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
    token: state.authRespObject.token
  })
  export default connect(mapStateToProps,{
    setConnectedDevice,store_user_information,get_remote_user_data,update_auth_state}
    )(HorizontalMetrics);
