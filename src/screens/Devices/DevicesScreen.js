import React,{useEffect,useState,useRef} from 'react';
import { View,Image,Platform,ScrollView,Dimensions ,Text,TouchableOpacity } from 'react-native';
import {Button,Overlay } from 'react-native-elements';
import {update_auth_state} from "../../redux/actions/AuthActions/authActions"
import {connect} from 'react-redux';
import {  update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
// import { TouchableOpacity } from 'react-native-gesture-handler';
import {addDevice,setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import  * as Permissions from 'expo-permissions';
import {BLESupport} from '../../model/BLEUtils/BLESupport';
import BLEDevicesListComponent from '../../components/BLEDevicesList';
import CompanySignatureComponent from '../../components/CompanySignatureComponent';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import { Notifications } from '../../model/Notifications/Notifications';
import { Device } from 'react-native-ble-plx';
import { BLEDevice } from '../../model/BLEUtils/BLEDevice';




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

       
        const unsubscribeBlur =  props.navigation.addListener('blur',()=>{
         manager.destroyBLE();
          setPairing(false);
 
        })
        discoverDevices()
        // Return the function to unsubscribe from the event so it gets removed on unmount
        return ()=>{ unsubscribeBlur};
      }, [props.navigation]);
      

  function discoverDevices(){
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
  }
      

    //   // Methods
      function pairDevice(){
        console.log("DevicesScreen connectedDevice",props.connectedDevice)
        const bleplxDevice = props.connectedDevice instanceof Device?props.connectedDevice:props.connectedDevice instanceof BLEDevice?props.connectedDevice.getDeviceInstance():null;

        if(manager.isBLEDevice(bleplxDevice)){
          if(Platform.OS === "ios" && bleplxDevice.isConnectable === false){
            setPairing(false);
            return;
          }
          if(bleplxDevice !== null){
            
          manager.getDeviceConnection(bleplxDevice).then((isConnected)=>{
            if(isConnected === true){
              console.log("We are connected")
                //If the new device is not yet connected to
                setTimeout(()=>{
                  BLELongBackgroundTask.readECGSignalInBackground(bleplxDevice,props.token,props.characteristics,props.deviceInformation,props.appVersion).then().catch()
                },1000)
              
              manager.destroyBLE();
              props.navigation.goBack()
            }else{
              alert("Connecting to metronome device timed out! Is device turned on?")
              setPairing(false);
            }
              

          }).catch((BleError)=>{
            setPairing(false);
            console.log("BleError",BleError);
            console.log("err message",BleError.reason);
            return;
          })
          setPairing(true);
          }else{
            setPairing(false);
          }

        }
      }
      function disconnectCurrentDevice(){
        BLELongBackgroundTask.stopECGBackgroundCollection().then(()=>{
         return Notifications.removeECGNotifications()
        }).then(()=>{
          setConnectedDevice(-1)
        }).catch(()=>{
          setConnectedDevice(-1)
        });
        
      }
      
      //Component values
      const devicesListValues = {
        setDevice: setDevice
      }


      //Components
      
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
              {props.connectedDevice === null || BLELongBackgroundTask.isReadingECG() === false?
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
  })
export default connect(mapStateToProps,{
  addDevice,
  setConnectedDevice,
  update_auth_state,
  update_internet_state,
  update_device_information,
})(DevicesScreen);