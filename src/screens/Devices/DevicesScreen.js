import React,{useEffect,useState,useRef} from 'react';
import { View,Image,Platform,ScrollView,Dimensions  } from 'react-native';
import { Input,Divider,Button } from 'react-native-elements';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import * as ScreenOrientation from 'expo-screen-orientation';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {addDevice,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import  * as Permissions from 'expo-permissions';
import {BLESupport} from '../../model/BLEUtils/BLESupport';
import BLEDevicesListComponent from '../../components/BLEDevicesList';
import CompanySignatureComponent from '../../components/CompanySignatureComponent';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { BLEDevice } from '../../model/BLEUtils/BLEDevice';
import { Notifications } from '../../model/Notifications/Notifications';




 function DevicesScreen(props) {
  
  
  
    //Hooks
    const [device,setDevice] = useState(props.connectedDevice instanceof BLEDevice? props.connectedDevice.getDeviceInstance():null);
    const [pairing,setPairing] = useState(false);
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.LOCATION, { ask: true });
    const [manager,setManager] = useState(new BLESupport())
    const [height,setHeight] = useState(Dimensions.get("screen").height * 0.9)
    const [scrollViewEnabled,setScrollViewEnabled] = useState(true)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    // const [refer,setRefer] = useRef(null)
      


    
    useEffect(() => {

       
        const unsubscribeBlur =  props.navigation.addListener('blur',()=>{
         manager.destroyBLE();
          setPairing(false);
 
        })
        // Return the function to unsubscribe from the event so it gets removed on unmount
        return ()=>{ unsubscribeBlur};
      }, [props.navigation]);
      

  
      

    //   // Methods
      function pairDevice(){
        console.log("DevicesScreen connectedDevice",device)
        if(manager.isBLEDevice(device)){
          if(Platform.OS === "ios" && device.isConnectable === false){
            setPairing(false);
            return;
          }
          
          manager.getDeviceConnection(device).then((isConnected)=>{
            if(isConnected === true){
              
                //If the new device is not yet connected to
                BLELongBackgroundTask.readECGSignalInBackground(device,props.token).then().catch()
              
              manager.destroyBLE();
              props.navigation.goBack()
            }else{
              console.log("Connecting to metronome device timed out! Is device turned on?")
              setPairing(false);
            }
              

          }).catch((BleError)=>{
            setPairing(false);
            console.log("BleError",BleError);
            console.log("err message",BleError.reason);
            return;
          })
          setPairing(true);

        }
      }
      function disconnectCurrentDevice(){
        BLELongBackgroundTask.stopECGBackgroundCollection().then(()=>{
         return Notifications.removeECGNotifications()
        }).catch(()=>{
          setDevice(device)
        });
        
      }
      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }
    return (
        <View style={{flex:1,backgroundColor:"black"}} 
        onStartShouldSetResponderCapture={() =>setScrollViewEnabled(true)}>
           <ScrollView scrollEnabled={scrollViewEnabled}
           showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{height:height}} nestedScrollEnabled={true}> 
           <View style={{flex:2}}>
                    <CentreAI />
                    <Image  source={require("../../assets/icons/device.png")} resizeMode='contain' style={{alignSelf:"center",width:110,height:90}}/>

                    <Button 
                  TouchableComponent={TouchableOpacity}
                  buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                  shadowColor:"#000",shadowOffset:{width:0,height:2},
                  shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                  title="Discover"
                  titleStyle={{color:"black"}}
                  onPress={()=>{
                    askForPermission().then(()=>{
                      // manager.findDevices();
          
                      manager.checkBLEStateListener(state=>{
                        console.log("manager status",state)
          
                        if (state === 'PoweredOn') {
                          manager.findDevices();
          
                        }
                      })
                    }).catch((err)=>{
                      console.log("permission err",err);
          
                    });
                  }}
                  />
              </View>
           <View style={{flex:2,backgroundColor:"#C4C4C4",margin:20}}
           
           onStartShouldSetResponderCapture={(e) => {
                  setScrollViewEnabled(false)
              
              }}
            >
              
           
                <BLEDevicesListComponent parentProps={devicesListValues}/>
              
           </View> 

            <View style={{flex:1}}>
              {props.connectedDevice === null || BLELongBackgroundTask.isReadingECG() === false?
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                    title="Pair"
                    titleStyle={{color:"black"}}
                    onPress={()=>pairDevice()}
                    loading={pairing?true:false}
                    />:
                     <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                    title="Disconnect"
                    titleStyle={{color:"black"}}
                    onPress={()=>disconnectCurrentDevice()}
                    />}
            </View>
               
           </ScrollView>
           <CompanySignatureComponent/>
           <NoInternetModal visible={props.hasInternet}/> 

        </View>
    )
}

const mapStateToProps  = state =>({
    devicesList: state.devicesObject.devices,
    connectedDevice: state.devicesObject.connectedDevice,
    token: state.authRespObject.token,
    selectedIndex: state.devicesObject.selectedIndex,
    hasInternet: state.appStateObject.hasInternet

  })
export default connect(mapStateToProps,{
  addDevice,
  setConnectedDevice,
  update_auth_state,
  update_internet_state
})(DevicesScreen);