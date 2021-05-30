import React,{useEffect,useState} from 'react';
import { View,Image,Platform,ScrollView,Dimensions ,Text,TouchableOpacity,NativeEventEmitter,NativeModules } from 'react-native';
import {Button } from 'react-native-elements';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {  update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {addDevice,deviceIsConnected,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import  * as Permissions from 'expo-permissions';
import BLEDevicesListComponent from '../../components/BLEDevicesList';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import CentreAI from '../../components/CentreAI';
import {  update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import Toast,{BaseToast} from 'react-native-toast-message';
import BleManager2 from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';
import BackgroundTimer from "react-native-background-timer"
import {scale} from 'react-native-size-matters'
import { SafeAreaView } from 'react-native';
import NetInfo from "@react-native-community/netinfo";
import CentreAIBack from '../../components/CentreAIBack';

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
  

    useEffect(() => {
       
        const unsubscribeBlur =  props.navigation.addListener('blur',()=>{
         
            // bleManagerEmitter.removeListener('BleManagerDisconnectPeripheral', handleDisconnectedPeripheral );
            bleManagerEmitter.removeListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
          
         
        })
        // Success code
        bleManagerEmitter.addListener('BleManagerDisconnectPeripheral',handleDisconnectedPeripheral);
        bleManagerEmitter.addListener('BleManagerDiscoverPeripheral', handleDiscoverPeripheral);
      
        discoverDevices()
        // Return the function to unsubscribe from the event so it gets removed on unmount
        return ()=>{ unsubscribeBlur};
      }, [props.navigation]);
      
      
      const toastConfig = {
   
        error: ({ text1,text2, props, ...rest }) => (
          <BaseToast
            {...rest}
            style={props.style}
            contentContainerStyle={{ paddingHorizontal: scale(15) }}
            text1Style={{
              fontSize: scale(15),
              fontWeight: '400'
            }}
            text1={text1}
            text2={text2}
          />
        ),
        success:({ text1,text2, props, ...rest }) => (
            <BaseToast
              {...rest}
              style={props.style}
              contentContainerStyle={{ paddingHorizontal: scale(15) }}
              text1Style={{
                fontSize: scale(15),
                fontWeight: '400'
              }}
              text1={text1}
              text2={text2}
            />
          )
      
      };
// Methods
  function discoverDevices(){
    askForPermission().then(()=>{
      return Permissions.getAsync(Permissions.LOCATION)
    }).then((result)=>{
      const {granted} = result;
      if(granted === true){
        if(Platform.OS === 'ios'){
          return BleManager2.start({ showAlert:true,restoreIdentifierKey:'metronome'}).then(()=>{

            BleManager2.scan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"],5, true).then(()=>{
            }).catch((err)=>{
              console.log("Peripherals ", err)
              displayAlertMessage('Scanning devices failed',"","red","error")
            })
          })
        }else if(Platform.OS === "android"){
          return BleManager2.enableBluetooth().then(()=>{
            return BleManager2.start({ showAlert:true,restoreIdentifierKey:'metronome'}).then(()=>{

              BleManager2.scan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"],5, true).then(()=>{
              }).catch((err)=>{
                console.log("Peripherals ", err)
                  displayAlertMessage("Scanning devices failed","","red","error")
              })
            })
          })
        }
       
      }else{
        alert("Reactivate the location permission in your phone settings to be able to find our devices and collect medical data")
      }
    })
  }
      

  const handleDisconnectedPeripheral = (data) => {
    if (data.peripheral ) {
      setConnectedDevice(-1)
      deviceIsConnected(false)
      
    }else{
      deviceIsConnected(true)
    }
    console.log('Disconnected from ' + data.peripheral);
  }
  
  
  
  
  
  
  
  const handleDiscoverPeripheral = (peripheral) => {
    // alert('handleDiscoverPeripheral')
    console.log('Got ble peripheral', peripheral);
    if (peripheral.name === "Centre" || peripheral.name === "Metronome") {
      addDevice(peripheral)
    }
   
  } 

  function displayAlertMessage(text1 = "",text2 = "",borderLeftColor = "",type = ""){
    Toast.show({
      text1: text1,
      text2:text2,
      type:type,
      autoHide:true,
      props:{
        style:{
            position:"absolute",top:scale(40),borderLeftColor:borderLeftColor,borderLeftWidth:scale(20)
        }
      },
      visibilityTime:4000
    });
  }
    
     

     

     
      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }

      // console.log("props.deviceIsConnected",props.deviceIsConnected)


      //Components
      
    return (
        <View style={{flex:1,backgroundColor:"black"}} onStartShouldSetResponderCapture={()=>setScrollViewEnabled(true)}>
          
           <SafeAreaView style={{flex:1}}>
          
           <ScrollView>
            <View >
                    <CentreAIBack navigation ={props.navigation}/>
                    <Toast ref={(ref) => Toast.setRef(ref)} style={{backgroundColor:"black",position:"absolute",bottom:scale(-300)}} 
                    config={toastConfig}/>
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
                          displayAlertMessage('Connecting to device ' + props.connectedDevice.id,"","orange","error")
                         
                         const connectionTimeout = setTimeout(()=>{
                           displayAlertMessage(`Device ${props.connectedDevice.id} connection failed`,"","red","error")
                            deviceIsConnected(false)
                            setConnectedDevice(-1)

                          },4000)
                            return BleManager2.connect(props.connectedDevice.id).then(()=>{
                             
                              if(Platform.OS === "android"){
                                return BleManager2.requestMTU(props.connectedDevice.id,287)
                              }else{
                                return;
                              }
                            
                          }).then(()=>{
                            props.connectedDevice.connected = true;
                            console.log("connected to ",props.connectedDevice)
                            displayAlertMessage(`Device ${props.connectedDevice.id} connection succeeded`,"","green","error")
                          clearTimeout(connectionTimeout)
                            deviceIsConnected(true)
                            props.navigation.navigate("DashboardScreens")
                          }).catch((err)=>{
                            console.log("device connection err",err)
                            displayAlertMessage('Device connection failed',"","red","error")
                            deviceIsConnected(false)
                            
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
                      if(props.connectedDevice !== null){
                        if(Platform.OS === 'android'){
                          BleManager2.refreshCache(props.connectedDevice.id).then((peripheralInfo)=>{
                            console.log("refreshCache Peripheral info:", peripheralInfo);
                           return BleManager2.disconnect(props.connectedDevice.id).then(()=>{
                          props.connectedDevice.connected = false;
                          bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                          bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                          bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
                          BackgroundTimer.stopBackgroundTimer()
                         return BackgroundService.stop()
                        }).catch((err)=>{
                          console.log("Disconnecting the device error",err)
                          deviceIsConnected(true)
                        })
                          }).catch((err)=>{
                            console.log("refresh cache errr",err)
                            deviceIsConnected(true)
                          })
                        }else if(Platform.OS === "ios"){
                          BleManager2.disconnect(props.connectedDevice.id).then(()=>{
                            props.connectedDevice.connected = false;
                            bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                            bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                            bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral");
                            BackgroundTimer.stopBackgroundTimer()
                            return BackgroundService.stop()
                          }).then(()=>{
                            setConnectedDevice(-1)
                            deviceIsConnected(false)
                          }).catch((err)=>{
                            console.log("Disconnecting the device error",err)
                            deviceIsConnected(true)
                          })
                          
                        }
                      }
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
    ecgCharacteristics:state.devicesObject.ecgCharacteristics,
  })
export default connect(mapStateToProps,{
  addDevice,
  setConnectedDevice,
  update_auth_state,
  update_internet_state,
  update_device_information,
})(DevicesScreen);