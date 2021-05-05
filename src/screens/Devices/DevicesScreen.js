import React,{useEffect,useState} from 'react';
import { View,Image,Platform,ScrollView,Dimensions ,Text,TouchableOpacity } from 'react-native';
import {Button,Overlay } from 'react-native-elements';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {  update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
// import { TouchableOpacity } from 'react-native-gesture-handler';
import {addDevice,deviceIsConnected,setCharacteristics,setConnectedDevice, setDeviceServices, setECGCharacteristics} from '../../redux/actions/DeviceActions/actions';
import  * as Permissions from 'expo-permissions';
import {BLESupport} from '../../model/BLEUtils/BLESupport';
import BLEDevicesListComponent from '../../components/BLEDevicesList';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import CentreAI from '../../components/CentreAI';
import { init_ble_stack, update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { Notifications } from '../../model/Notifications/Notifications';
import { BLEDevice } from '../../model/BLEUtils/BLEDevice';
import { addMetronomeDevice } from '../../model/BLEUtils/BLEDeviceFilter';
import Toast from 'react-native-toast-message';



 function DevicesScreen(props) {
  
  
    //Hooks
    const [device,setDevice] = useState(props.connectedDevice);
    const [pairing,setPairing] = useState(false);
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.LOCATION, { ask: true });
    const [manager,setManager] = useState(new BLESupport())
    const [height,setHeight] = useState(Dimensions.get("screen").height * 0.9)
    const [scrollViewEnabled,setScrollViewEnabled] = useState(true)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [reloadMainComponent,setReloadMainComponent] = useState(false)
    


    
    useEffect(() => {

      init_ble_stack()
       
        const unsubscribeBlur =  props.navigation.addListener('blur',()=>{
          if(props.BLEManager !== null){
            props.BLEManager.stopDeviceScan()
          }
         
        })
        discoverDevices()
        // Return the function to unsubscribe from the event so it gets removed on unmount
        return ()=>{ unsubscribeBlur};
      }, [props.navigation]);
      
      useEffect(()=>{
        if(props.BLEManager !== null){
          props.BLEManager.startDeviceScan(["3368ffa9-77bf-46b2-a148-1cbeb8ca490c"], null, (error, device) => {  
          
                addDevice(device);
    
              
    
          })
        }
      },[props.BLEManager,props.navigation])

  function discoverDevices(){
    askForPermission().then(()=>{
      // manager.findDevices();
      init_ble_stack()
    });
  }
      

    //   // Methods
      function pairDevice(){
        Toast.show({
          text1: 'Pairing device',
          type:"info"
        });
        props.connectedDevice.isConnected().then((isConnected)=>{

          if(isConnected === true){
            props.connectedDevice.discoverAllServicesAndCharacteristics("DEVICE_CONNECTION").then((device)=>{
              return device.isConnected().then((isConnected)=>{
                console.log(",,,,,,,,,,,,, isConnected ,,,,,,,",isConnected)
                if(isConnected === true){
                  return device.services().then((servicesList)=>{
                    setDeviceServices(servicesList)
                    deviceIsConnected(true)
                    props.navigation.navigate("DashboardScreens")
                    // const services = servicesList;
                    // setTimeout(()=>setDeviceServices(servicesList),1000)
                   
                      // setPairing(true)
                  })
                }else if(isConnected === false){
                  setDeviceServices([])
                    deviceIsConnected(false)
                }
              })
             
            }).catch((err)=>{
                console.log("Pairing failed",JSON.stringify(err))
                deviceIsConnected(false)
                Toast.show({
                  text1: 'Connection to device failed',
                  type:"error"
                });
      
              })
          }else{
            props.BLEManager.connectToDevice(props.connectedDevice.id,{timeout:10000,refreshGatt:"OnConnected",requestMTU:287,autoConnect:true}).then((device)=>{
              // console.log("Discoveringggg all device characteristics",device)
             
              return device.discoverAllServicesAndCharacteristics("DEVICE_CONNECTION");
          }).then((device)=>{
            return device.isConnected().then((isConnected)=>{
              console.log(",,,,,,,,,,,,, isConnected ,,,,,,,",isConnected)
              if(isConnected === true){
                return device.services().then((servicesList)=>{
                  setDeviceServices(servicesList)
                  deviceIsConnected(true)
                  props.navigation.navigate("DashboardScreens")
                  // const services = servicesList;
                  // setTimeout(()=>setDeviceServices(servicesList),1000)
                 
                    // setPairing(true)
                })
              }else if(isConnected === false){
                setDeviceServices([])
                  deviceIsConnected(false)
              }
            })
           
          }).catch((err)=>{
              console.log("Pairing failed",JSON.stringify(err))
              deviceIsConnected(false)
              Toast.show({
                text1: 'Connection to device failed',
                type:"error"
              });
    
            })
          }
        })
       
        
       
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
        // BLELongBackgroundTask.stopECGBackgroundCollection().then(()=>{
        //  return Notifications.removeECGNotifications()
        // }).then(()=>{
        //   setConnectedDevice(-1)
        // }).catch(()=>{
        //   setConnectedDevice(-1)
        // });
        
      }
      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }

      console.log("props.deviceIsConnected",props.deviceIsConnected)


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
                  shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                  title="Discover"
                  titleStyle={{color:"black"}}
                  onPress={()=>{
                   discoverDevices();
                  }}
                  />
              </View>
           <View style={{flex:2,backgroundColor:"#C4C4C4",margin:20}}
           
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
                    if(props.connectedDevice){
                       pairDevice()
                     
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
                    onPress={()=>disconnectCurrentDevice()}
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
  init_ble_stack,
  setECGCharacteristics
})(DevicesScreen);