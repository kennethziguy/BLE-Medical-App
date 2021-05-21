import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import { View, Text,Image,ScrollView,NativeModules, NativeEventEmitter,TouchableOpacity,TextInput } from 'react-native'
import {Divider,Avatar,Overlay,Button} from 'react-native-elements'
import {connect} from 'react-redux';
import { store_user_information, update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import { deviceIsConnected, setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import { ECGToolBoxCalculator } from '../../model/ECGUtils/ECGToolBoxCalculator';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import {  update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {update_patient_biometric_parts} from '../../redux/actions/BiometricsActions/actions'
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import moment from 'moment';
import BleManager from 'react-native-ble-manager';
import { convertBinaryToInt } from '../../model/BLEUtils/BinaryToInt';
import {Notifications} from '../../model/Notifications/Notifications'
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { Platform } from 'react-native';
import * as BackgroundFetch from 'expo-background-fetch';

const BleManagerModule = NativeModules.BleManager;

const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);

 function DashboardScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [visible, setVisible] = useState(false);
    const [ECGToolBox,setECGToolBox] = useState(new ECGToolBoxCalculator());
    const [connectedDevice,setConnectedDevice] = useState(props.connectedDevice)
    const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);
    const [movement,setMovement] = useState(null)
    const [sop,setSop] = useState({hr:0,ox:0})
    const [HR,setHR] = useState(null)
    const [OX,setOX] = useState(null)
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)
    const tilesMenuRef = useRef(null);
    const movementRef = useRef(null)
    const hrRef = useRef(null);
    const oxRef = useRef(null)
   
    function HelpMessage(){
        return (
            <Overlay isVisible={helpMessageVisible} onBackdropPress={toggleOverlayHelpMessage} overlayStyle={{backgroundColor:"#D9D9D9"}} >
                <View style={{margin:scale(10)}}> 
                    <Text style={{alignSelf:"center",fontSize:scale(26),marginBottom:scale(20)}}>Help</Text>
                    <Text style={{alignSelf:"center",fontSize:scale(18),marginBottom:scale(20)}}>NumberOne AI, Inc. takes customer support very seriously. If you have a question, please email us at shared@numberone.ai.</Text>
                    <Button 
                        TouchableComponent={TouchableOpacity}
                        buttonStyle={{backgroundColor:"grey",width:scale(120), height:scale(52),borderRadius:scale(100),elevation:scale(200),alignItems:"center",justifyContent:'center',
                        shadowColor:"#000",shadowOffset:{width:0,height:scale(2)},
                            shadowOpacity:0.1,shadowRadius:scale(2) ,elevation:scale(2),alignSelf:"center"}}
                            onPress={()=>{setHelpMessageVisible(false)}}
                                title="OK"
                                titleStyle={{color:"black"}}
                                />
                </View>
            </Overlay>
        )
    }

    const toggleOverlayHelpMessage = () => {
        setHelpMessageVisible(false);
      };
    
    

    const [metrics,setMetrics] = useState({
        heartRate:ECGToolBox.getHeartRate(),
        heartRateVariability: ECGToolBox.getHeartRateVariability()
    })
    const currentDay = new Date();

    const [dates,setDates] = useState([
        {key:"TZY",date:moment(currentDay).subtract(3,"days").format("MMMM DD,YYYY"),day:moment(currentDay).subtract(3,"days").format("ddd"),selected:false},
        {key:"AEI",date:moment(currentDay).subtract(2,"days").format("MMMM DD,YYYY"),day:moment(currentDay).subtract(2,"days").format("ddd"),selected:false},
        {key:"gnA",date:moment(currentDay).subtract(1,"days").format("MMMM DD,YYYY"),day:moment(currentDay).subtract(1,"days").format("ddd"),selected:false},
        {key:"PDG",date:moment(currentDay).format("MMMM DD,YYYY"),day:"Today",selected:true}
    ]);
  
    useEffect(()=> {
       ( async ()=>{
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === true){
            const deviceInfo = {}
            await BleManager.retrieveServices(props.connectedDevice.id);
            const ManuFacturer =  await BleManager.read(props.connectedDevice.id,"3f12245a-791c-40f5-afdd-77379846069f","a879794f-9bca-4890-aadf-cfd168adf9ff");
            const Hware =  await BleManager.read(props.connectedDevice.id,"3f12245a-791c-40f5-afdd-77379846069f","bb6ccf6f-975d-431a-89f8-612157d52696");
            const Fmware =  await BleManager.read(props.connectedDevice.id,"3f12245a-791c-40f5-afdd-77379846069f","b1866b48-c5c9-4373-8948-8e35969ecebf");
            const Sample_Rate =  await BleManager.read(props.connectedDevice.id,"3f12245a-791c-40f5-afdd-77379846069f","46b6a811-af1a-4a2e-8251-d9bfcc04a092");

           
           deviceInfo[Buffer.from(ManuFacturer,'base64').toString().split(":")[0]] =  Buffer.from(ManuFacturer,'base64').toString().split(":")[1]
           deviceInfo[Buffer.from(Hware,'base64').toString().split(":")[0]] =  Buffer.from(Hware,'base64').toString().split(":")[1]
           deviceInfo[Buffer.from(Fmware,'base64').toString().split(":")[0]] =  Buffer.from(Fmware,'base64').toString().split(":")[1]
           deviceInfo[Buffer.from(Sample_Rate,'base64').toString().split(":")[0]] =  Buffer.from(Sample_Rate,'base64').toString().split(":")[1]
    
            console.log("deviceInfo",deviceInfo)
            update_device_information(deviceInfo)
            }else if(userManager.getUserType() === "Patient" && props.connectedToDevice === false){
                console.log("Dashboard: bleManagerEmitter before",bleManagerEmitter)
                bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral"); 
                console.log("Dashboard: bleManagerEmitter after",bleManagerEmitter)           
            }
       }
       )()
       
    },[props.connectedToDevice])

    useEffect(()=>{
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === true){
            
              BLELongBackgroundTask.readECGSignalInBackground(props.token,props.deviceInformation,props.appVersion,props.connectedDevice.id).then().catch()
        }
    },[props.deviceInformation])
  
    useEffect(() => {
        // list_user_biometrics_parts(props.token,remoteUserManager.getAssociationId,remoteUserManager.getAssociationId())
      const raw_signal_callback = (emittedData)=>{
        //   updateUI(emittedData.raw_signal)
      }

      const raw_imu = (emittedData)=>{
          console.log("emitted imu",emittedData)
        // setMovement(emittedData.motion_vectors.ax)
        movementRef.current.setNativeProps({
            text:'' + emittedData.motion_vectors.ax
        })
      }

      const raw_sop = (emittedData)=>{
        //   console.log("emitted sop",emittedData)
        // setSop({hr:emittedData.sop_vectors.HR,ox:emittedData.sop_vectors.OX} )
        hrRef.current.setNativeProps({
            text: '' + emittedData.sop_vectors.HR
        })
       
        oxRef.current.setNativeProps({
            text:'' + emittedData.sop_vectors.OX
        })
      }

      if(Platform.OS === "ios"){
        PushNotificationIOS.requestPermissions().then().catch()
        
      }
      
      // Add your events here
          raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)
          raw_signal_Listener.on(BLELongBackgroundTask.MOVEMENT_MONITORING,raw_imu)
          raw_signal_Listener.on(BLELongBackgroundTask.SOP_MONITORING,raw_sop)


         
         return()=>{
            raw_signal_Listener.removeAllListeners() 
         }
    }, [props.navigation]);
   
    function updateUI(raw_signal){
            
        //Display Data
        ECGToolBox.collectRawSignal(raw_signal);

        setMetrics({
            heartRate:ECGToolBox.getHeartRate(),
            heartRateVariability:ECGToolBox.getHeartRateVariability()
        })
           
             
       }
    
    
    return (
        <View style={{flex:1,backgroundColor:"#000000"}}>
                    
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:scale(30)}}>

            <CentreAI/>
            <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
            <HelpMessage />
            {
            userManager.getUserType() === "Patient"?< >
            <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,paddingTop:scale(5),justifyContent:"center",alignSelf:"center"}}>CARDIOLOGY MONITORING </Text>
            <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,justifyContent:"center",alignSelf:"center",marginTop:scale(-3)}}>IN PROGRESS</Text>
            </>:
                <>
                <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,marginTop:scale(-20),justifyContent:"center",alignSelf:"center"}}>{
                    `${remoteUserManager.getRemoteUser_firstName()} ${remoteUserManager.getRemoteUser_lastName()}`
                }</Text>
                <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,justifyContent:"center",alignSelf:"center"}}>{
                    `${remoteUserManager.getRemoteUser_location()}`
                }</Text>
                </>
           } 
          
            <View style={{flexDirection:"row",justifyContent:'space-between',marginTop:scale(10),width:'100%',flex:1}}>
                {
                    dates.map((value,index,list)=>{
                        return(
                            <View style={{flex:1}} key={value.key}>
                                <TouchableOpacity onPress={()=>{
                                    
                                    const updatedDate = list.map((d,i)=>{
                                       if(index === i){
                                        d.selected = !d.selected ;
                                        return d;
                                       }else{
                                        d.selected = false;
                                        return d;
                                       }  
                                    })
                                    setDates(updatedDate)
                                }}>
                                <Text style={{fontSize:scale(18),color:value.selected?"#8DC9AA":"white",textAlign:"center"}}>{value.day}</Text>
                                <Text style={{fontSize:scale(8),color:value.selected?"#8DC9AA":"white",textAlign:"center"}}>{value.date}</Text>
                                <Divider style={{height:value.selected?scale(3):scale(0),marginTop:scale(7),marginLeft:scale(20),marginRight:scale(20)}}/>
                                </TouchableOpacity>
                            </View>
                        )
                    })
                }
            </View>
            <View style={{flexDirection:"row",marginLeft:scale(60),marginRight:scale(60),marginTop:scale(10)}}>
                <Divider style={{height:scale(2),flex:1,alignSelf:"center"}}/>
                <Text style={{color:"white",textAlign:"center",flex:1,fontSize:scale(14)}} allowFontScaling={true} adjustsFontSizeToFit={true} numberOfLines={0}>Vital Statistics</Text>
                <Divider style={{height:scale(2),flex:1,alignSelf:"center"}}/>
           </View>
            <View style={{borderColor:"#E5E1E6",borderWidth:scale(2),margin:scale(5),marginLeft:scale(16),marginRight:scale(25),marginTop:scale(5),flexWrap:"wrap",flexDirection:"row",justifyContent:"space-between",padding:scale(5)}}
                ref={tilesMenuRef} onLayout={({nativeEvent})=>{
                    console.log("ssssssssssssssssssssss layoutEvent",nativeEvent)
                }}>
               <View style={{alignSelf:"center",backgroundColor:'#43464B',
                        justifyContent:"center",flexBasis:"49.2%",height:scale(115),margin:scale(1)}}>

                   <TextInput ref={hrRef} adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#8DC9AA",textAlign:'center'}} value={`0`} editable={false}/>
                   <Text  style={{fontSize:scale(13),color:"white",textAlign:"center"}}>Heart Rate</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),width:scale(167),margin:scale(1)}}>
                   <Text adjustsFontSizeToFit={true} style={{fontSize:scale(42),color:"#E3A69F",textAlign:"center"}}>{
                       metrics.heartRateVariability
                       }</Text>
                   <Text style={{fontSize:scale(13),color:"white",textAlign:'center'}}>Heart Rate Variability</Text>
                   <Text style={{fontSize:scale(13),color:"white",alignSelf:'center',position:"absolute",top:scale(97)}}>(HRV)</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),width:scale(167),margin:scale(1)}}>

                   <TextInput  ref={movementRef} adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#E3A69F",textAlign:'center'}} value={`0`} editable={false}/>
                   <Text  style={{fontSize:scale(14),color:"white",textAlign:'center'}}>Movement</Text>

                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),margin:scale(1),}}>
                    <View style={{flexDirection:"row",justifyContent:"space-around"}}>
                        {/* <Text adjustsFontSizeToFit={true} style={{fontSize:scale(14),color:"white"}}>Systolic</Text> */}
                        {/* <Text adjustsFontSizeToFit={true} style={{fontSize:scale(14),color:"white"}}>Diastolic</Text> */}
                    </View>
                    <View style={{flexDirection:"row",justifyContent:"space-around"}}>

                        <TextInput ref={oxRef} adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}} editable={false} value={`0`}/>
                        {/* <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}}>0</Text> */}
                    </View>
                  
                   <Text style={{fontSize:scale(14),color:"white",textAlign:'center'}}>Sp02</Text>
                </View> 
             
            </View>
            {
                   userManager.getUserType() === "Patient"?
                   <View style={{width:"100%"}}>
                   <TouchableOpacity style={{marginTop:scale(10),alignSelf:"flex-end",marginRight:scale(26.5)}} onPress={()=>props.navigation.navigate("PatientDashboardSettingsScreen")}>
                       <Image source={require("../../assets/icons/settings.png")} style={{height:scale(27),width:scale(27),alignSelf:"flex-end"}}/>
                   </TouchableOpacity>
               </View>:<></>
               }
            </ScrollView>
            <NoInternetModal visible={props.hasInternet}/> 
        </View>
    )
}

const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    connectedDevice: state.devicesObject.connectedDevice,
    hasInternet: state.appStateObject.hasInternet,
    biometricParts: state.biometricParts.biometricParts,
    servicesList:state.devicesObject.servicesList,
    connectedToDevice:state.devicesObject.isDeviceConnected,
    BLEManager:state.appStateObject.BLEManager,
    deviceInformation:state.userDataStorageObject.deviceInformation,
    appVersion:state.userDataStorageObject.appVersion,
})
export default  connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
    get_remote_user_data,
    setConnectedDevice,
    update_internet_state,
    update_patient_biometric_parts,
    update_device_information
})(DashboardScreen)