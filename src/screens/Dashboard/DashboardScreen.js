import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import { View, Text,Image,ScrollView } from 'react-native'
import {Divider,Avatar} from 'react-native-elements'
import {connect} from 'react-redux';
import { store_user_information, update_device_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import { setConnectedDevice, setDeviceServices} from '../../redux/actions/DeviceActions/actions';
import { ECGToolBoxCalculator } from '../../model/ECGUtils/ECGToolBoxCalculator';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import {TouchableOpacity} from 'react-native-gesture-handler'
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import { init_ble_stack, update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {update_patient_biometric_parts} from '../../redux/actions/BiometricsActions/actions'
import { scale, verticalScale, moderateScale } from 'react-native-size-matters';
import moment from 'moment';

 function DashboardScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [visible, setVisible] = useState(false);
    const [ECGToolBox,setECGToolBox] = useState(new ECGToolBoxCalculator());
    const [connectedDevice,setConnectedDevice] = useState(props.connectedDevice)
    const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);
    const [noInternetConnection,setNoInternetConnection] = useState(!props.hasInternet)
    const tilesMenuRef = useRef(null);
    

    

   
    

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
  
    useEffect(()=>{
        
       if(userManager.getUserType() === "Patient" && props.connectedToDevice === true){
        BLELongBackgroundTask.deviceIsConnected = true;

        props.BLEManager.connectToDevice(props.connectedDevice.id,{refreshGatt:"OnConnected"}).then((device)=>{
            // console.log("Discoveringggg all device characteristics",device)
           
            return device.discoverAllServicesAndCharacteristics("DEVICE_CONNECTION");
        }).then((device)=>{
          return device.characteristicsForService("3f12245a-791c-40f5-afdd-77379846069f")
        }).then((characteristics)=>{
            const promises = [];
            characteristics.forEach((charac)=>{
                promises.push(charac.read())
            })
            Promise.all(promises).then((result)=>{
                const deviceInfo = {};
                for(let i = 0; i < result.length; i++){
                 const data  = Buffer.from(result[i].value,"base64").toLocaleString();
                 const keyPair = data.split(":");
                 deviceInfo[keyPair[0]] = keyPair[1]
                }
                console.log("deviceInfo",deviceInfo)
                update_device_information(deviceInfo)
                
                //Update the device information
                // update_device_information(deviceInfo)
                
            }).catch((err)=>{
                console.log("Device information error",JSON.stringify(err))
            })  
        })
      

        // const subscription =  services[2].monitorCharacteristic("2c40e8d3-c84f-4528-9261-81a40fdcc8b7",(err,charac)=>{
        //          if(connectingDeviceWithApp === false){
        //              subscription.remove()
        //              const subs = charac._manager._activeSubscriptions;
        //              for(const listener in charac._manager._activeSubscriptions){
        //                  subs[listener].remove();
        //              }
                     
        //              // charac._manager.destroy()
                    
        //          }  
        //      if(err){
                 
        //          console.log("desiredCharacteristics listener",JSON.stringify(err));
     
        //      } 
             
        //         console.log("charac",charac.value)                
        //  },"ECG_Monitoring");
       }
    },[props.connectedToDevice])

    useEffect(()=>{
        if(userManager.getUserType() === "Patient" && props.connectedToDevice === true){
              BLELongBackgroundTask.readECGSignalInBackground(props.BLEManager,props.token,props.deviceInformation,props.appVersion,props.connectedDevice.id).then().catch()
            // console.log("props.appVersion",props.appVersion)
        }
    },[props.deviceInformation])
  
    useEffect(() => {
        // list_user_biometrics_parts(props.token,remoteUserManager.getAssociationId,remoteUserManager.getAssociationId())
      const raw_signal_callback = (emittedData)=>{
          updateUI(emittedData.raw_signal)
          // console.log("Data", emittedData)
      }
      
      // Add your events here
          raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)


          //Update provider information
         
         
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
                    
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom:30}}>

            <CentreAI/>
            <UsersControlMenu  visible={visible} setVisible={setVisible} navigation={props.navigation} remoteUser={props.remoteUser}/>
            {
            userManager.getUserType() === "Patient"?< >
            <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,paddingTop:scale(5),justifyContent:"center",alignSelf:"center"}}>CARDIOLOGY MONITORING </Text>
            <Text style={{color:"#CCFFE5",fontSize:scale(12),flex:1,justifyContent:"center",alignSelf:"center",marginTop:scale(-5)}}>IN PROGRESS</Text>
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
          
            <View style={{flexDirection:"row",justifyContent:'space-between',marginTop:10,width:'100%',flex:1}}>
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
            <View style={{flexDirection:"row",marginLeft:60,marginRight:60,marginTop:20}}>
                <Divider style={{height:scale(2),flex:1,alignSelf:"center"}}/>
                <Text style={{color:"white",textAlign:"center",flex:1,fontSize:scale(14)}}>Vital Statistics</Text>
                <Divider style={{height:scale(2),flex:1,alignSelf:"center"}}/>
           </View>
            <View style={{borderColor:"#E5E1E6",borderWidth:scale(2),margin:scale(5),marginLeft:scale(16),marginRight:scale(25),marginTop:scale(5),flexWrap:"wrap",flexDirection:"row",justifyContent:"space-between",padding:scale(5)}}
                ref={tilesMenuRef} onLayout={({nativeEvent})=>{
                    console.log("ssssssssssssssssssssss layoutEvent",nativeEvent)
                }}>
               <View style={{alignSelf:"center",backgroundColor:'#43464B',
                        justifyContent:"center",flexBasis:"49.2%",height:scale(115),margin:scale(1)}}>
                   <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#8DC9AA",textAlign:'center'}}>{
                       metrics.heartRate
                    }</Text>
                   <Text style={{fontSize:scale(13),color:"white",textAlign:"center"}}>Heart Rate</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),width:scale(167),margin:scale(1)}}>
                   <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#E3A69F",textAlign:"center"}}>{
                       metrics.heartRateVariability
                       }</Text>
                   <Text style={{fontSize:scale(13),color:"white",textAlign:'center'}}>Heart Rate Variability</Text>
                   <Text style={{fontSize:scale(13),color:"white",alignSelf:'center',position:"absolute",top:scale(93)}}>(HRV)</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),width:scale(167),margin:scale(1)}}>
                   <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#E3A69F",textAlign:'center'}}>0</Text>
                   <Text style={{fontSize:scale(14),color:"white",textAlign:'center'}}>Movement</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:scale(115),margin:scale(1),}}>
                    <View style={{flexDirection:"row",justifyContent:"space-around"}}>
                        <Text adjustsFontSizeToFit={true} style={{fontSize:scale(14),color:"white"}}>Systolic</Text>
                        <Text adjustsFontSizeToFit={true} style={{fontSize:scale(14),color:"white"}}>Diastolic</Text>
                    </View>
                    <View style={{flexDirection:"row",justifyContent:"space-around"}}>
                        <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}}>0</Text>
                        <Text adjustsFontSizeToFit={true} style={{fontSize:scale(52),color:"#D63031",textAlign:'center'}}>0</Text>
                    </View>
                  
                   <Text style={{fontSize:scale(14),color:"white",textAlign:'center'}}>Blood Pressure</Text>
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
    setDeviceServices,
    init_ble_stack,
    update_device_information
})(DashboardScreen)