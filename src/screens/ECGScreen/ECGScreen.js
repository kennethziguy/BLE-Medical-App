import React, {
    useState,
    useEffect,
  } from 'react';
  import {
    StyleSheet, Text, View,Image,
    ScrollView,FlatList
  } from 'react-native';
import { BLESupport } from '../../model/BLEUtils/BLESupport';
import {connect} from 'react-redux';
import { setConnectedDevice } from '../../redux/actions/DeviceActions/actions'
import ECGChart from '../../components/ECGGraph';
import { TouchableOpacity } from 'react-native-gesture-handler';
import ProviderECGGraph from '../../components/ProviderECGGraph'
import {Divider,Avatar,ListItem} from 'react-native-elements'
import {store_user_information,store_profile_picture, set_selected_provider_img} from '../../redux/actions/UserDataStorageActions/actions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import { LockOrientationInLandscape, LockOrientationToPortrait } from '../ScreenOrientations';
import {scale} from 'react-native-size-matters'





function HorizontalMetrics(props) {
  const DEFAULT = "Raw Signal";
  const HIGHPASS = "Baseline";
  const SMOOTHING = "Smooth Filter";
  const BASELINE_SMOOTHING = "Baseline & Smoothing"

  const [runningState,setRunningState] = useState(false);
  const [visible, setVisible] = useState(false);
  const [bleSupport,setBleSupport] = useState(new BLESupport())
  const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
  const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
  const [secondaryProfilePicture,setSecondaryProfilePicture] = useState('')
  const [profilePicture,setProfilePicture] = useState(props.profilePicture)
  const [providerImg,setProviderImg] = useState(props.selectedProviderImg)
  const [selectedFilter,setSelectedFilter] = useState(0)
  
  

  const toggleOverlay = () => {
    setVisible(!visible);
  };
  
   
  useEffect(() => {

    const subscribe = props.navigation.addListener('focus', () => {
      
      LockOrientationInLandscape()      
    });
    
    const unsubscribe = props.navigation.addListener('blur', () => {
      bleSupport.destroyBLE();
      LockOrientationToPortrait()
      
    });

   
    return ()=>{subscribe,unsubscribe};
  }, [props.navigation]);

  const keyExtractor = (item, index) => index.toString()

  const renderItem = ({ item,index }) => (
   
     <ListItem bottomDivider containerStyle={{backgroundColor:index === selectedFilter?"#8DC9AA":"white",borderRadius:10,margin:1}} onPress={()=>{
       console.log("renderItem selected",index)
      //  filterPos = index;
       setSelectedFilter(index)
     }}>
       <ListItem.Content>
         <ListItem.Title style={{fontSize:scale(10),textAlign:"center",alignSelf:"center"}}>{item}</ListItem.Title>
       </ListItem.Content>
     </ListItem>
   )
   
 
    return (
      <View style={styles.container}>
      
        <ScrollView contentContainerStyle={{height:"100%"}}>
          <View style={{flexDirection:"row",alignItems:"center"}}>
              <TouchableOpacity style={{alignSelf:"center",marginLeft:20}} onPress={()=>props.navigation.goBack()}>
                  <Image style={{width:40,height:32}} source={require("../../assets/icons/left-arrow.png")}/>
              </TouchableOpacity>
              <View style={[{flex:1,marginBottom:20,marginLeft:-20}]}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:77,width:224,marginLeft:2}}/>
                <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
            </View>
            <FlatList
            keyExtractor={keyExtractor}
            data={[
                DEFAULT,
                HIGHPASS,
                SMOOTHING
                
              ]}
            horizontal= {true}
            renderItem={renderItem}
          style={{flex:1,marginTop:20,padding:10}}
          />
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
                      source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../../assets/icons/dummy_profile_pic.png")}
                      containerStyle={{marginTop:20}}
                      size='medium'
                          />
                    <Avatar 
                        rounded
                        source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../../assets/icons/doctor.png")}
                        containerStyle={{marginTop:20,marginStart:-20}}
                        size='medium'
                        />
                   </>
                 }
              </View>
          </View>
          <Text style={{fontSize:26,color:"#8DC9AA",textAlign:"center",justifyContent:"center"}}>ECG</Text>
          <View style={{flex:10,width:"100%",margin:5}}>
            {
              userManager.getUserType() === "Provider" || userManager.getUserType() === "Nurse"?
              <ProviderECGGraph navigation={props.navigation} selectedFilter={selectedFilter}/> :<ECGChart  navigation={props.navigation} token={props.token} selectedFilter={selectedFilter} />
            }
          </View>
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
    token: state.authRespObject.token,
    profilePicture: state.userDataStorageObject.profilePicture,
    selectedProviderImg:state.providerReducer.selectedProviderImg,

  })
  export default connect(mapStateToProps,{
    setConnectedDevice,
    store_user_information,
    get_remote_user_data,
    update_auth_state,
    store_profile_picture,
    set_selected_provider_img
  }
    )(HorizontalMetrics);
