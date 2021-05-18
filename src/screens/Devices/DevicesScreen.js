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
import Toast from 'react-native-toast-message';
import BleManager2 from 'react-native-ble-manager';
import BackgroundService from 'react-native-background-actions';
import BackgroundTimer from "react-native-background-timer"
import {scale} from 'react-native-size-matters'
const BleManagerModule = NativeModules.BleManager;
const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);


 function DevicesScreen(props) {
  
  
    //Hooks
    const [device,setDevice] = useState(props.connectedDevice);
    const [pairing,setPairing] = useState(false);
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.LOCATION, { ask: true });
    const [height,setHeight] = useState(Dimensions.get("screen").height * 0.9)
    const [scrollViewEnabled,setScrollViewEnabled] = useState(true)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [reloadMainComponent,setReloadMainComponent] = useState(false)
    const [newDevice,setNewDevice] = useState(props.connectedDevice)
  



    
const handleDisconnectedPeripheral = (data) => {
  if (data.peripheral ) {
    setConnectedDevice(-1)
    deviceIsConnected(false)
    
  }else{
    deviceIsConnected(true)
  }
  console.log('Disconnected from ' + data.peripheral);
}





const retrieveConnected = () => {
  BleManager2.getConnectedPeripherals([]).then((results) => {
    if (results.length == 0) {
      console.log('No connected peripherals')
    }
    console.log(results);
    for (var i = 0; i < results.length; i++) {
      var peripheral = results[i];
      peripheral.connected = true;
      peripherals.set(peripheral.id, peripheral);
      setList(Array.from(peripherals.values()));
    }
  });
}

const handleDiscoverPeripheral = (peripheral) => {
  // alert('handleDiscoverPeripheral')
  console.log('Got ble peripheral', peripheral);
  if (peripheral.name === "Centre" || peripheral.name === "Metronome") {
    addDevice(peripheral)
  }
 
} 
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
      
      
 

  function discoverDevices(){
    askForPermission().then(()=>{
      BleManager2.start({ showAlert:true,restoreIdentifierKey:'metronome'}).then(()=>{

        BleManager2.scan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"],5, true).then(()=>{
        }).catch((err)=>{
          alert('we are discovering')
          console.log("Peripherals ", err)
          Toast.show({
            text1: 'Scanning devices failed',
            type:"error"
          });
        })
      })
    });
  }
      

    //   // Methods
      function pairDevice(){
        Toast.show({
          text1: 'Pairing device',
          type:"info"
        });
        
        
       
      }

     

      function disconnectCurrentDevice(){
        // console.log("disconnecting",props.route)
       if(props.BLEManager !== null && props.deviceIsConnected === true){
        const subs = props.BLEManager._activeSubscriptions;
        for(const listener in props.BLEManager._activeSubscriptions){
            subs[listener].remove();
        }
        console.log("disconnecting last")
        props.BLEManager.cancelDeviceConnection(props.connectedDevice.id).then((device)=>{
          deviceIsConnected(false)
          console.log("device is disconnected",device)
          
        }).catch((err)=>{
          deviceIsConnected(false)
          console.log("Err disconnection",JSON.stringify(err))
        }).finally(()=>{
          deviceIsConnected(false)
         return props.BLEManager.cancelTransaction("ECG_Monitoring")
         
        })
        BLELongBackgroundTask.deviceIsConnected = false;
        
        setConnectedDevice(-1)
       }
       Toast.show({
        text1: 'Successful disconnection',
        type:"success"
      });
       
        
      }
      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }

      // console.log("props.deviceIsConnected",props.deviceIsConnected)


      //Components
      
    return (
        <View style={{flex:1,backgroundColor:"black"}} 
        onStartShouldSetResponderCapture={() =>setScrollViewEnabled(true)}>
           <ScrollView scrollEnabled={scrollViewEnabled}
           showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{height:height}} nestedScrollEnabled={true}> 
           <View style={{flex:2}}>
                    <CentreAI />
                    <Toast ref={(ref) => Toast.setRef(ref)} />
                    <Image  source={require("../../assets/icons/device.png")} resizeMode='contain' style={{alignSelf:"center",width:110,height:90}}/>

                    <Button 
                  TouchableComponent={TouchableOpacity}
                  buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                  shadowColor:"#000",shadowOffset:{width:0,height:2},
                  shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:scale(20)}}
                  title="Discover"
                  titleStyle={{color:"black"}}
                  onPress={()=>{
                   discoverDevices();
                  }}
                  />
                  {props.deviceIsConnected === true?<Text style={{color:"white",textAlign:"center",paddingTop:scale(10),fontSize:16}}>firmware:{props.deviceInformation.firmware}, hardware:{props.deviceInformation.hardware}</Text>:<></>}
              </View>
              
           <View style={{flex:3,backgroundColor:"#C4C4C4",margin:scale(20),marginTop:scale(110)}}
           
           onStartShouldSetResponderCapture={(e) => {
                  setScrollViewEnabled(false)
              
              }}
            >
              
                <BLEDevicesListComponent parentProps={devicesListValues} />
              
           </View> 

            <View style={{flex:1}}>
              {props.deviceIsConnected === false?
                <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                    title="Pair"
                    titleStyle={{color:"black"}}
                    onPress={()=>{
                        if(props.connectedDevice !== null){
                          Toast.show({
                            text1: 'Connecting to device ' + props.connectedDevice.id,
                            type:"info"
                          });
                         const connectionTimeout = setTimeout(()=>{
                            Toast.show({
                            text1: `Device ${props.connectedDevice.id} connection failed`,
                            type:"error"
                          });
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
                            Toast.show({
                            text1: `Device ${props.connectedDevice.id} connection succeeded`,
                            type:"success"
                          });
                          clearTimeout(connectionTimeout)
                            deviceIsConnected(true)
                            props.navigation.navigate("DashboardScreens")
                          }).catch((err)=>{
                            console.log("device connection err",err)
                            Toast.show({
                            text1: 'Device connection failed',
                            type:"error"
                          });
                            deviceIsConnected(false)
                            
                          })
                      
                         
                        }
                    }}
                    loading={pairing?true:false}
                    />:
                     <Button 
                    TouchableComponent={TouchableOpacity}
                    buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                    shadowColor:"#000",shadowOffset:{width:0,height:2},
                    shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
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