import React,{useEffect,useState} from 'react';
import { View,Image,Platform,ScrollView ,Text,TouchableOpacity,NativeEventEmitter,NativeModules } from 'react-native';
import {Button } from 'react-native-elements';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {  update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {addDevice,deviceIsConnected,isCollectingDeviceData,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import  * as Permissions from 'expo-permissions';
import BLEDevicesListComponent from '../../components/BLEDevicesList';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import CentreAI from '../../components/CentreAI';
import {  update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import BleManager2 from 'react-native-ble-manager';
import {useToast} from 'native-base'
import {scale} from 'react-native-size-matters'
import { SafeAreaView } from 'react-native';
import CentreAIBack from '../../components/CentreAIBack';
import { diconnectFromDevice, isBluetoothOn } from '../../model/Utils/DeviceUtils';
import { store } from '../../redux';
import { ECGMedicalDataStreamerClass } from '../../model/MedicalDataStreamer/index';
import { get_user_profile, update_user_profile_for_push_notification } from '../../apis/userprofile/Profile';
import { ShareDataCollector } from '../../model/ShareData/ShareDataCollector';
import { ECGDataStreamingToModelAPIHelper } from '../../model/MedicalDataStreamer/ECGDataStreamingToModelAPIHelper';
import { CartoonyWindowDiscreteWavelet } from '../../model/SignalComputation/WindowProcessing/CartoonyWindowDiscreteWavelet';
import { SocketHelperSingleton } from '../../model/MedicalDataStreamer/SocketHelper';
import { WindowECGHealthMetrics } from '../../model/SignalComputation/WindowProcessing/HealthMetrics';
import reactotron from 'reactotron-react-native';

const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);


 function DevicesScreen(props) {
  
  
    //Hooks
    const [device,setDevice] = useState(props.connectedDevice);
    const [pairing,setPairing] = useState(false);
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.LOCATION, { ask: true });
    const [scrollViewEnabled,setScrollViewEnabled] = useState(true)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [reloadMainComponent,setReloadMainComponent] = useState(false)
    const [newDevice,setNewDevice] = useState(props.connectedDevice)
    const toast = useToast();
const {ass_id} = store.getState().userDataStorageObject.userProfile
    
    // alert("we are in devices screnn")
    useEffect(() => {
       
        const unsubscribeBlur =  props.navigation.addListener('blur',()=>{
         
            // bleManagerEmitter.removeListener('BleManagerDisconnectPeripheral', handleDisconnectedPeripheral );
            bleManagerEmitter.removeListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
          
         
        })

          const unsubscribeFocus =  props.navigation.addListener('focus',()=>{
            discoverDevices().then(()=>{
             bleManagerEmitter.addListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
   
            })
          })
        
        // Success code
      
        // Return the function to unsubscribe from the event so it gets removed on unmount
        return ()=>{ unsubscribeBlur,unsubscribeFocus};
      }, [props.navigation]);
      

// Methods
  function discoverDevices(){
    return askForPermission().then(()=>{
      return Permissions.getAsync(Permissions.LOCATION)
    }).then((result)=>{

      return isBluetoothOn().then((hasBluetooth)=>{
        if(hasBluetooth === true){
          const {granted} = result;
          triggerBLEToDiscover(granted)
        }else{
          displayAlertMessage("Turn your bluetooth on","Bluetooth is required to connect to our devices","infor")
        }
      })
     
    })
  }
      
function triggerBLEToDiscover(granted){
  if(granted === true){
    if(Platform.OS === 'ios'){
      return BleManager2.start({ showAlert:true,restoreIdentifierKey:'metronome'}).then(()=>{

        BleManager2.scan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"],10, true).then(()=>{
        }).catch((err)=>{
          console.log("Peripherals ", err)
          displayAlertMessage('Scanning devices failed',"","error")
        })
      })
    }else if(Platform.OS === "android"){
      return BleManager2.enableBluetooth().then(()=>{
        return BleManager2.start({ showAlert:true,restoreIdentifierKey:'metronome'}).then(()=>{

          BleManager2.scan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"],10, true).then(()=>{
          }).catch((err)=>{
            console.log("Peripherals ", err)
              displayAlertMessage("Scanning devices failed","","error")
          })
        })
      })
    }
   
  }else{
    displayAlertMessage("Reactivate the location permission to find our devices","","info")
  }
}
 
    
  
  const handleDiscoverPeripheral = (peripheral) => {
    // alert('handleDiscoverPeripheral')
    const {name} = peripheral
    const {localName} = peripheral.advertising
    if ( (typeof localName === "string" && localName.toLowerCase().includes("centre")) || (typeof name === "string" && name.toLowerCase().includes("centre")) ) {
      addDevice(peripheral)
    }
   
  } 

  function displayAlertMessage(text1 = "",text2 = "",type = ""){
    toast.show({
      title: text1,
      description:text2,
      id:Date.now(),
      placement:"top",
      status:type,
      style:{
        width:"100%",
        alignSelf:"center"
      }
    })
  }      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }

      function disconnectSocket(){
        const socket = SocketHelperSingleton.getServerSocketSingleton();
        if(socket instanceof ECGMedicalDataStreamerClass){
          socket.releaseAllSocketResources();
          SocketHelperSingleton.setServerSingletion(null)
        }
      }


      function notifyProviderDataUploadEnded(){
        const socket = SocketHelperSingleton.getServerSocketSingleton();
        if(socket instanceof ECGMedicalDataStreamerClass){
          setTimeout(()=>disconnectSocket(),500)

        }
      }


      
      
    return (
        <View style={{flex:1,backgroundColor:"black"}} onStartShouldSetResponderCapture={()=>setScrollViewEnabled(true)}>
          
           <SafeAreaView style={{flex:1}}>
          
           <ScrollView>
            <View >
                    <CentreAIBack navigation ={props.navigation}/>
                  
                    <Image  source={require("../../assets/icons/device.png")} resizeMode='contain' style={{alignSelf:"center",width:scale(90),height:scale(80)}}/>

                    <Button 
                      TouchableComponent={TouchableOpacity}
                      buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(42),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                      shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                      shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(10)}}
                      title="Discover"
                      titleStyle={{color:"black"}}
                      onPress={()=>{
                      discoverDevices();
                      }}
                  />
                  {props.deviceIsConnected === true?<Text style={{color:"white",textAlign:"center",paddingTop:scale(10),fontSize:scale(16)}}>firmware:{props.deviceInformation.firmware}, hardware:{props.deviceInformation.hardware}</Text>:<></>}
              </View>
              
           <View style={{flex:2,backgroundColor:"#C4C4C4",margin:scale(10)}}
           
           onStartShouldSetResponderCapture={(e) => {
                  setScrollViewEnabled(false)
              
              }}
            >
              
                <BLEDevicesListComponent parentProps={devicesListValues} />
              
           </View> 

            <View >
              {props.deviceIsConnected === false?
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(48),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                    shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(5),marginBottom:scale(30)}}
                    title="Pair"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                        if(props.connectedDevice !== null){
                          displayAlertMessage("Connecting to device " + props.connectedDevice.id,"","info")
                            return BleManager2.connect(props.connectedDevice.id).then(()=>{
                              bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                              if(Platform.OS === "android"){
                                return BleManager2.requestMTU(props.connectedDevice.id,287)
                              }else{
                                return;
                              }
                            
                          }).then(()=>{
                            return get_user_profile(props.token)
                          }).then((profile)=>{  
                            return update_user_profile_for_push_notification(profile,props.token).then(()=>{
                              const {ass_id} = profile;
                              if(ass_id !== undefined ){
                                SocketHelperSingleton.setServerSingletion(new ECGMedicalDataStreamerClass(ass_id,profile))
                               }
                            })
                          }).then(()=>{
                            props.connectedDevice.connected = true;
                            console.log("connected to ",props.connectedDevice)
                            displayAlertMessage(`Device ${props.connectedDevice.id} connection succeeded`,"","success")
                            deviceIsConnected(true)
                            props.navigation.navigate("DashboardScreens")
                          }).catch((err)=>{
                            console.log("device connection err",err)
                            displayAlertMessage('Device connection failed',"","error")
                            deviceIsConnected(false)
                            setConnectedDevice(-1)
                            disconnectSocket()
                          })
                      
                         
                        }
                    }}
                    loading={pairing?true:false}
                    />:
                     <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:scale(311), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                    shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),marginTop:scale(20)}}
                    title="Disconnect"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                      diconnectFromDevice(props.connectedDevice.id);
                      ShareDataCollector.init_share_data_list();
                      ECGDataStreamingToModelAPIHelper.stopECGDataStreamingToAIModel()
                      CartoonyWindowDiscreteWavelet.resetWindowCartoomyWavelet();
                      WindowECGHealthMetrics.reset()
                      
                    }}
                    />}
            </View>
            </ScrollView>
               
           <NoInternetModal visible={props.hasInternet}/> 
           </SafeAreaView>

        </View>
    )
}

const mapStateToProps  = state =>({
    devicesList: state.devicesObject.devices,
    connectedDevice: state.devicesObject.connectedDevice,
    characteristics: state.devicesObject.characteristics,
    token: state.authRespObject.token,
    selectedIndex: state.devicesObject.selectedIndex,
    hasInternet: state.appStateObject.hasInternet,
    deviceInformation:state.userDataStorageObject.deviceInformation,
    appVersion:state.userDataStorageObject.appVersion,
    BLEManager:state.appStateObject.BLEManager,
    deviceIsConnected:state.devicesObject.isDeviceConnected,
  })
export default connect(mapStateToProps,{
  addDevice,
  setConnectedDevice,
  update_auth_state,
  update_internet_state,
  update_device_information,
})(DevicesScreen);