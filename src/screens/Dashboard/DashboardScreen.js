import React,{useState,useEffect,useRef,useLayoutEffect} from 'react'
import { View, Text,Image,ScrollView } from 'react-native'
import {Divider,Avatar} from 'react-native-elements'
import {connect} from 'react-redux';
import { store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import { setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import { ECGToolBoxCalculator } from '../../model/ECGUtils/ECGToolBoxCalculator';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import {TouchableOpacity} from 'react-native-gesture-handler'
import UsersControlMenu from '../../components/UsersControlMenu';
import CentreAI from '../../components/CentreAI';
import { update_internet_state } from '../../redux/actions/AppState/actions';
import NoInternetModal from '../../components/NoInternetModal';
import {update_patient_biometric_parts} from '../../redux/actions/BiometricsActions/actions'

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
    const [dates,setDates] = useState([
        {key:"TZY",date:"March 2,2021",day:"Sun",selected:false},
        {key:"AEI",date:"March 2,2021",day:"Mon",selected:false},
        {key:"gnA",date:"March 2,2021",day:"Tue",selected:false},
        {key:"PDG",date:"March 3,2021",day:"Today",selected:true}
    ]);
  
    
  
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
            <Text style={{color:"#CCFFE5",fontSize:12,flex:1,paddingTop:5,justifyContent:"center",alignSelf:"center"}}>CARDIOLOGY MONITORING </Text>
            <Text style={{color:"#CCFFE5",fontSize:12,flex:1,justifyContent:"center",alignSelf:"center",marginTop:-5}}>IN PROGRESS</Text>
            </>:
                <>
                <Text style={{color:"#CCFFE5",fontSize:12,flex:1,marginTop:-20,justifyContent:"center",alignSelf:"center"}}>{
                    `${remoteUserManager.getRemoteUser_firstName()} ${remoteUserManager.getRemoteUser_lastName()}`
                }</Text>
                <Text style={{color:"#CCFFE5",fontSize:12,flex:1,justifyContent:"center",alignSelf:"center"}}>{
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
                                <Text style={{fontSize:18,color:value.selected?"#8DC9AA":"white",textAlign:"center"}}>{value.day}</Text>
                                <Text style={{fontSize:8,color:value.selected?"#8DC9AA":"white",textAlign:"center"}}>{value.date}</Text>
                                <Divider style={{height:value.selected?3:0,marginTop:7,marginLeft:20,marginRight:20}}/>
                                </TouchableOpacity>
                            </View>
                        )
                    })
                }
            </View>
            <View style={{flexDirection:"row",marginLeft:60,marginRight:60,marginTop:20}}>
                <Divider style={{height:2,flex:1,alignSelf:"center"}}/>
                <Text style={{color:"white",textAlign:"center",flex:1,fontSize:14}}>Vital Statistics</Text>
                <Divider style={{height:2,flex:1,alignSelf:"center"}}/>
           </View>
            <View style={{borderColor:"#E5E1E6",borderWidth:2,margin:5,marginLeft:25,marginRight:25,marginTop:5,flexWrap:"wrap",flexDirection:"row",justifyContent:"space-between",padding:5}}
                ref={tilesMenuRef} onLayout={({nativeEvent})=>{
                    console.log("ssssssssssssssssssssss layoutEvent",nativeEvent)
                }}>
               <View style={{alignSelf:"center",backgroundColor:'#43464B',
                        justifyContent:"center",flexBasis:"49.2%",height:140,margin:1}}>
                   <Text style={{fontSize:52,color:"#8DC9AA",textAlign:'center'}}>{
                       metrics.heartRate
                    }</Text>
                   <Text style={{fontSize:13,color:"white",textAlign:"center"}}>Heart Rate</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:140,width:167,margin:1}}>
                   <Text style={{fontSize:52,color:"#E3A69F",textAlign:"center"}}>{
                       metrics.heartRateVariability
                       }</Text>
                   <Text style={{fontSize:13,color:"white",textAlign:'center'}}>Heart Rate Variability</Text>
                   <Text style={{fontSize:13,color:"white",alignSelf:'center',position:"absolute",top:120}}>(HRV)</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:140,width:167,margin:1}}>
                   <Text style={{fontSize:52,color:"#E3A69F",textAlign:'center'}}>0</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:'center'}}>Movement</Text>
                </View> 
                <View style={{alignSelf:"center",backgroundColor:'#43464B',flexBasis:"49.2%",
                            justifyContent:"center",height:140,width:167,margin:1,}}>
                   <Text style={{fontSize:52,color:"#D63031",textAlign:'center',position:"relative",right:25,top:20}}>0</Text>
                   <Text style={{fontSize:14,color:"white",position:"absolute",top:70,left:36}}>Systolic</Text>
                   <Text style={{fontSize:25,color:"#D63031",textAlign:'center',fontWeight:"bold"}}>/</Text>
                   <Text style={{fontSize:52,color:"#D63031",textAlign:'center',position:"relative",left:35,bottom:30}}>0</Text>
                   <Text style={{fontSize:14,color:"white",position:"absolute",top:107,left:95}}>Diastolic</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:'center',position:"relative",bottom:15}}>Blood Pressure</Text>
                </View> 
             
            </View>
            {
                   userManager.getUserType() === "Patient"?
                   <View style={{width:"100%"}}>
                   <TouchableOpacity style={{marginTop:10,alignSelf:"flex-end",marginRight:26.5}} onPress={()=>props.navigation.navigate("PatientDashboardSettingsScreen")}>
                       <Image source={require("../../assets/icons/settings.png")} style={{height:27,width:27,alignSelf:"flex-end"}}/>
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
})
export default  connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
    get_remote_user_data,
    setConnectedDevice,
    update_internet_state,
    update_patient_biometric_parts,

})(DashboardScreen)