import React,{useState,useEffect,useRef,memo,} from 'react'
import { View, Text,Image
    ,NativeModules, NativeEventEmitter,
    TouchableOpacity,TextInput,
    Dimensions,
    PixelRatio,StyleSheet } from 'react-native'
import {Divider,Overlay,Button} from 'react-native-elements'
import {connect} from 'react-redux';
import { has_data_upload_ceased_due_internet, store_user_information, update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import {  isCollectingDeviceData, setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import { ECGToolBoxCalculator } from '../../model/ECGUtils/ECGToolBoxCalculator';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import {  update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {update_patient_biometric_parts} from '../../redux/actions/BiometricsActions/actions'
import { scale } from 'react-native-size-matters';
import moment from 'moment';
import BleManager from 'react-native-ble-manager';
import PushNotificationIOS from '@react-native-community/push-notification-ios';
import { Platform } from 'react-native';
import { SafeAreaView } from 'react-native';
import { BLESignalProcessingBridge } from '../../model/SignalComputation/BLESignalProcessingBridge';
import { addDeviceDisconnectionListener, addInternetDisconnectionListener, diconnectFromDevice } from '../../model/Utils/DeviceUtils';
import NetInfo from "@react-native-community/netinfo";
import BluetoothStateManager from 'react-native-bluetooth-state-manager';
import reactotron from 'reactotron-react-native';
import CentreAIBack from '../../components/CentreAIBack'
import { store } from '../../redux';
import { ECGMedicalDataStreamerClass } from '../../model/MedicalDataStreamer';

const {height,width,fontScale} = Dimensions.get('screen')
const BleManagerModule = NativeModules.BleManager;

const bleManagerEmitter = new NativeEventEmitter(BleManagerModule);
const ECGSignalBridge = store.getState().signalCompuationReducer.ECGSignalComputationBridge;

 function DashboardScreen(props) {
     console.log("############################",store.getState().userDataStorageObject.userProfile.notification_ids)
    const userManager = new MainUserManagement(props.userProfile)
    const remoteUserManager= new RemoteUserManagement(props.remoteUser)
    const [visible, setVisible] = useState(false);
    const [ECGToolBox,setECGToolBox] = useState(new ECGToolBoxCalculator());
    const [connectedDevice,setConnectedDevice] = useState(props.connectedDevice)
    const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const [helpMessageVisible,setHelpMessageVisible] = useState(false)
    const [state,setState] = useState(false);
    const tilesMenuRef = useRef(null);
    const movementRef = useRef(null)
    const hrRef = useRef(null);
    const oxRef = useRef(null)
    const hrvRef = useRef(null)

    function HelpMessage(){
        return (
            <Overlay isVisible={helpMessageVisible} onBackdropPress={toggleOverlayHelpMessage} overlayStyle={{backgroundColor:"#D9D9D9",height:"60%"}} >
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
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === true && props.isCollectingData === false){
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
    
            update_device_information(deviceInfo)
            }else if(userManager.getUserType() === "Patient" && props.connectedToDevice === false){
                console.log("Dashboard: bleManagerEmitter before",bleManagerEmitter)
                bleManagerEmitter.removeAllListeners("BleManagerDidUpdateValueForCharacteristic");
                bleManagerEmitter.removeAllListeners("BleManagerDisconnectPeripheral");
                bleManagerEmitter.removeAllListeners("BleManagerDiscoverPeripheral"); 
                console.log("Dashboard: bleManagerEmitter after",bleManagerEmitter) 
                BLESignalProcessingBridge.BLESignalProcessingEvent.emit(BLESignalProcessingBridge.RESET_STREAMING)

            }
       }
       )()
       
    },[props.connectedToDevice])

    useEffect(()=>{
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === false){
            const unsubscribe = props.navigation.addListener("focus",()=>{
                movementRef.current.setNativeProps({
                    text:'0'
                })
                hrRef.current.setNativeProps({
                    text: '0' 
                })
        
                oxRef.current.setNativeProps({
                    text:'0'
                })
                hrvRef.current.setNativeProps({
                    text:'0'
                })
                setState(!state)

            })
            return ()=>unsubscribe
        }
    
       
    },[props.connectedToDevice])

    useEffect(()=>{
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === true && props.isCollectingData === false){
            //Listen for internet state
            const internetListener = NetInfo.addEventListener(networkState => {
                if(networkState.isConnected === false){
                    has_data_upload_ceased_due_internet(true)
                  diconnectFromDevice(props.connectedDevice.id)
                  update_internet_state(networkState.isConnected);
                  internetListener()
                }    
              });

            const subscription = BluetoothStateManager.onStateChange((bluetoothState)=>{
                if(bluetoothState !== "PoweredOn"){
                    has_data_upload_ceased_due_internet(true);
                    diconnectFromDevice(props.connectedDevice.id);
                    subscription.remove()
                }
            })
           if(Platform.OS === "android"){
                const {NativeApiModule} = NativeModules;
                NativeApiModule.startService(()=>{
                    addDeviceDisconnectionListener(internetListener,subscription)
                    return BLELongBackgroundTask.readECGSignalInBackground(props.token,props.deviceInformation,props.appVersion,props.connectedDevice.id).then().catch()
                })
           }else if(Platform.OS === "ios"){
            addDeviceDisconnectionListener(internetListener,subscription)
            BLELongBackgroundTask.readECGSignalInBackground(props.token,props.deviceInformation,props.appVersion,props.connectedDevice.id).then().catch()
           }
          isCollectingDeviceData(true)
        }
    },[props.deviceInformation])
  
    useEffect(() => {
        if(userManager.getUserType() === 'Patient'){
            const raw_signal_callback = (emittedData)=>{
                //   updateUI(emittedData.raw_signal)
                hrRef.current.setNativeProps({
                    text:`${ECGSignalBridge.getHeartRate()=== -1?'...':ECGSignalBridge.getHeartRate()}`
                })
                hrvRef.current.setNativeProps({
                    text:`${ECGSignalBridge.getHeartRateVariability() === -1?'...':ECGSignalBridge.getHeartRateVariability()}`
                })
                
              }
        
              const raw_imu = (emittedData)=>{
                movementRef.current.setNativeProps({
                    text:'' + emittedData.motion_vectors.ax
                })
              }
        
              const raw_sop = (emittedData)=>{
                
               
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
        }else if(userManager.getUserType() === 'Provider'){
          const socket =   store.getState().userSocketReducer.UserSocket;

          if(socket instanceof ECGMedicalDataStreamerClass){
             
                socket.getStreamedECGDataFromCloud((data)=>{
                    const {Heart_Rate,Heart_Rate_Variability} = data;
                        try{
                            hrRef.current.setNativeProps({
                                text:`${Heart_Rate=== -1?'...':Heart_Rate}`
                            })
                            hrvRef.current.setNativeProps({
                                text:`${Heart_Rate_Variability=== -1?'...':Heart_Rate_Variability}`
                            })
                        }catch(err){}
                    
                 
                })
  
                socket.listenForPatientDataUploadState((state)=>{
                      if(state === false){
                        try{
                            hrRef.current.setNativeProps({
                                text:`0`
                            })
    
                            hrvRef.current.setNativeProps({
                                text:`0`
                            })
                        }catch(err){}
                          
                      }
                })
            
             }
        }
    }, [props.navigation]);
   
  

    
     

     function FirstComponent(thisProps){
         return(
             <View style={{height:"40%"}}>
                      {userManager.getUserType() === "Patient"?<CentreAI/>:<CentreAIBack navigation={props.navigation}/>}

        <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser} setHelpMessageVisible={setHelpMessageVisible}/>
        {/* <Text style={{color:"#CCFFE5",fontSize:scale(15),justifyContent:"center",alignSelf:"center",}}>Patient</Text> */}

        <HelpMessage />

        {
        userManager.getUserType() === "Patient"?
            <>
            </>:
            <>
            <Text style={{color:"#CCFFE5",fontSize:scale(12),marginTop:scale(30),justifyContent:"center",alignSelf:"center"}}>{
                `${remoteUserManager.getRemoteUser_firstName()} ${remoteUserManager.getRemoteUser_lastName()}`
            }</Text>
            <Text style={{color:"#CCFFE5",fontSize:scale(12),justifyContent:"center",alignSelf:"center"}}>{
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
             </View>
         )
     }

     const FirstComponentMemo = memo(FirstComponent)

     function TilesComponents(thisProps){
        return(
            <View style={{height:"100%"}}>

               <View style={{flexDirection:"row",flexWrap:"nowrap",height:"40%",flex:1,margin:scale(1)}}>
                   
                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",height:"100%",flex:1,marginLeft:scale(1),marginRight:scale(3)}}>
                       <TextInput ref={hrRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={{fontSize:scale(52),color:"#8DC9AA",textAlign:'center'}} value={`0`} editable={false}/>
                       <Text  allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={styles.readingSubtitles}>Heart Rate</Text>
                   </View> 

                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",flex:1,height:"100%"}}>
                           <TextInput  ref={hrvRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={{fontSize:scale(52),color:"#E3A69F",textAlign:"center"}} value={"0"} editable={false}/>
                           <Text allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true} style={styles.readingSubtitles}>Heart Rate Variability</Text>                      
                   </View>

               </View> 

               <View style={{flexDirection:"row",flexWrap:"nowrap",height:"50%",flex:1,margin:scale(1)}}>

                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",flex:1,height:"100%",marginLeft:scale(1),marginRight:scale(3)}}>
                       <TextInput  ref={movementRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={{fontSize:scale(52),color:"#E3A69F",textAlign:'center'}} value={`0`} editable={false}/>
                       <Text  allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={styles.readingSubtitles}>Movement</Text>
                   </View> 

                   <View style={{alignSelf:"center",backgroundColor:'#43464B',justifyContent:"center",flex:1,height:"100%"}}> 
                       <TextInput ref={oxRef} allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}} editable={false} value={`0`}/>
                       <Text  allowFontScaling={true} numberOfLines={1}  adjustsFontSizeToFit={true}  style={styles.readingSubtitles}>Sp02</Text>
                   </View> 

               </View>
 
            </View>
        )
    }  
   
    const TilesComponentMemo = memo(TilesComponents)

     function HealthDashboardComponent(thisProps){
         console.log("rerender")
         return(
             <View style={{height:"47.5%",alignSelf:'center',width:"100%"}}>
                <View style={{flexDirection:"row",marginLeft:scale(60),marginRight:scale(60),alignItems:'center',justifyContent:'center'}}>
                        <Divider style={{height:scale(2),marginTop:scale(5),alignSelf:"center",width:'30%'}}/>
                        <Text style={{color:"white",textAlign:"center",flex:1,fontSize:scale(16),margin:scale(5),marginBottom:scale(0)}} allowFontScaling={true} adjustsFontSizeToFit={true} numberOfLines={1}>Vital Statistics</Text>
                        <Divider style={{height:scale(2),marginTop:scale(5),alignSelf:"center",width:'30%'}}/>
                    </View>
                    <View style={{borderColor:"#E5E1E6",borderWidth:scale(2),margin:scale(5),alignSelf:"center",width:"93%",marginTop:scale(5),flexDirection:"column",justifyContent:"space-between",padding:scale(5)}}
                        ref={tilesMenuRef} onLayout={({nativeEvent})=>{
                        }}>
                    <TilesComponentMemo />
                    
                </View>
                {
                userManager.getUserType() === "Patient"?
                <View style={{width:"100%",flex:1}}>
                <TouchableOpacity style={{alignSelf:"flex-end",marginRight:scale(16.5),height:scale(40),width:scale(40)}} onPress={()=>props.navigation.navigate("PatientDashboardSettingsScreen")}>
                    <Image source={require("../../assets/icons/settings.png")} style={{height:scale(25),width:scale(25),alignSelf:"flex-end"}}/>
                </TouchableOpacity>
            </View>:<></>
            }
                                <NoInternetModal visible={props.hasInternet}/> 

             </View>
         )
     }
     const HealthDashboardComponentMemo = memo(HealthDashboardComponent)

    return (
        <SafeAreaView  style={{backgroundColor:"#000000",flex:1,flexDirection:"column"}}> 

                <FirstComponentMemo />
                <HealthDashboardComponentMemo />
        </SafeAreaView>

    )
}

const styles = StyleSheet.create({
    readingSubtitles:{
       
         fontSize:scale(fontScale * 15),
         color:"white",
         textAlign:'center',
         paddingLeft:scale(2),
         paddingRight:scale(2),
         marginTop:Platform.OS === "android"?scale(-15):0
    },
    readingSubtitlesAndroid:{
       
        fontSize:30,
        color:"white",
        textAlign:'center',
        paddingLeft:scale(2),
        paddingRight:scale(2)
   }
})
const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    auth_state:state.authRespObject.auth_state,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    connectedDevice: state.devicesObject.connectedDevice,
    isCollectingData:state.devicesObject.isCollectingData,
    hasInternet: state.appStateObject.hasInternet,
    biometricParts: state.biometricParts.biometricParts,
    servicesList:state.devicesObject.servicesList,
    connectedToDevice:state.devicesObject.isDeviceConnected,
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
    update_device_information,
    has_data_upload_ceased_due_internet,
    isCollectingDeviceData,
    
})(DashboardScreen)