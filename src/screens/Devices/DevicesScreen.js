import React,{useEffect,useState} from 'react';
import { View, Text,Image, FlatList,Platform,ScrollView  } from 'react-native';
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





 function DevicesScreen(props) {
  
  
  
    //Hooks
    const [device,setDevice] = useState(props.connectedDevice);
    const [pairing,setPairing] = useState(false);
    const [permission, askForPermission ] = Permissions.usePermissions(Permissions.LOCATION, { ask: true });
    const [manager,setManager] = useState(new BLESupport())
 
      
      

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
        if(manager.isBLEDevice(device) && props.connectedDevice !== null){
          
          if(Platform.OS === "ios" && device.isConnectable === false){
            setPairing(false);
            return;
          }
          manager.getDeviceConnection(device).then((isConnected)=>{
            if(isConnected === true){
              BLELongBackgroundTask.readECGSignalInBackground(device,props.token).then().catch()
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

        }
      }
      
      const devicesListValues = {
        setDevice: setDevice
      }
    return (
        <View style={{flex:1,backgroundColor:"black"}}>
           <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:200}}> 
           <View>
                    <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                    <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
                    <Image  source={require("../../assets/icons/device.png")} resizeMode='contain' style={{alignSelf:"center",width:110,height:90,marginTop:20}}/>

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
           <View style={{height:"50%",backgroundColor:"#C4C4C4",margin:20}}>
              
           
                <BLEDevicesListComponent parentProps={devicesListValues}/>
              
           </View> 

            <Button 
                  TouchableComponent={TouchableOpacity}
                  buttonStyle={{backgroundColor:"#8DC9AA",width:311, height:52,borderRadius:100,elevation:200,alignSelf:"center",
                  shadowColor:"#000",shadowOffset:{width:0,height:2},
                  shadowOpacity:0.1,shadowRadius:2 ,elevation:2,marginTop:20}}
                  title="Pair"
                  titleStyle={{color:"black"}}
                  onPress={()=>pairDevice()}
                  loading={pairing?true:false}
                  />
                <CompanySignatureComponent/>
           </ScrollView>
          
           
        </View>
    )
}

const mapStateToProps  = state =>({
    devicesList: state.devicesObject.devices,
    connectedDevice: state.devicesObject.connectedDevice,
    token: state.authRespObject.token

  })
export default connect(mapStateToProps,{addDevice,setConnectedDevice,update_auth_state})(DevicesScreen);