import React,{useState,useEffect} from 'react'
import { View, Text,Image,ScrollView,Alert } from 'react-native'
import {Divider,Avatar} from 'react-native-elements'
import {connect} from 'react-redux';
import {store_user_information} from '../../redux/actions/UserDataStorageActions/actions'
import {update_auth_state} from '../../redux/actions/AuthActions/authActions'
import {get_remote_user_data} from '../../redux/actions/RemoteUserData/actions'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {RemoteUserManagement} from "../../model/UserManagement/RemoteUserManagement"
import NavigationOverlayMenu from '../../components/NavigationOverlayMenu'
import { setConnectedDevice} from '../../redux/actions/DeviceActions/actions';
import {DataPersister} from '../../database/DataPersister'
import { ECGToolBoxCalculator } from '../../model/ECGUtils/ECGToolBoxCalculator';
import { BLELongBackgroundTask } from '../../model/BLEUtils/BLELongBackgroundReading';
import {TouchableOpacity} from 'react-native-gesture-handler'

 function DashboardScreen(props) {
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [remoteUserManager,setRemoteUserManager] = useState(new RemoteUserManagement(props.remoteUser))
    const [visible, setVisible] = useState(false);
    const [dataPersister,setDataPersister] = useState(new DataPersister(props.token));
    const [ECGToolBox,setECGToolBox] = useState(new ECGToolBoxCalculator());
    const [connectedDevice,setConnectedDevice] = useState(props.connectedDevice)
    const [raw_signal_Listener,setSignalListener] = useState(BLELongBackgroundTask.BLEemitter);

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
        //Get ready to save  raw ecg signal both locally and remotely
      // dataPersister.init_dataPersister_storage_bucket(new TempLocalDatabase())
      // dataPersister.persist_raw_ecg_signal();
      const raw_signal_callback = (emittedData)=>{
          updateUI(emittedData.raw_signal)
          // console.log("Data", emittedData)
      }
      
      // Add your events here
          raw_signal_Listener.on(BLELongBackgroundTask.ECG_MONITORING,raw_signal_callback)

      
        
  
  
    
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
        <View style={{flex:1,backgroundColor:"black"}}>
                    <NavigationOverlayMenu visible={visible} setVisible={setVisible} navigation={props.navigation}/>
            <ScrollView showsHorizontalScrollIndicator={false} showsVerticalScrollIndicator={false} contentContainerStyle={{paddingBottom: 100}}>

            <View style={{flex:1}}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='center' style={{alignSelf:"center"}}/>
                <Divider style={{height:2,marginRight:30,marginLeft:30}}/>
             </View>
            <View style={{flexDirection:"row",width:"100%",justifyContent:"space-between",flex:1}}>
                
                <TouchableOpacity style={{alignSelf:"center",marginLeft:20,marginTop:20}} onPress={()=>setVisible(!visible)}>
                    <Image style={{width:40,height:32}}
                        source={require("../../assets/icons/hamburger.png")}/>
                </TouchableOpacity>
               
               <View style={{alignSelf:"center"}}>
                    
                    {userManager.getUserType() === "Patient"?<View style={{flexDirection:"row",flex:3}} >
                    <Avatar
                        rounded
                        source={require("../../assets/icons/stuart.png")}
                        containerStyle={{alignSelf:"center",marginTop:20}}
                        size='large'
                    /><Avatar
                        rounded
                        source={require("../../assets/icons/physician.png")}
                        containerStyle={{alignSelf:"center",marginTop:20,marginStart:-20}}
                        size='large'
                    />
                    </View>:
                    <Avatar
                    rounded
                    source={remoteUserManager.getRemoteUser_profile_picture()}
                    containerStyle={{alignSelf:"center",marginTop:20}}
                    size='large'
                />
                    }
                   
                    
                <Text style={{color:"#CCFFE5",fontSize:12,flex:1,paddingTop:20,justifyContent:"center",alignSelf:"center"}}>{
                    userManager.getUserType() === "Patient"? "CARDIOLOGY MONITORING\n\tIN PROGRESS":`${remoteUserManager.getRemoteUser_firstName()} ${remoteUserManager.getRemoteUser_lastName()}\n${remoteUserManager.getRemoteUser_location()}`
                }</Text>
               </View>
               {
                   userManager.getUserType() === "Patient"?
                   <TouchableOpacity style={{alignSelf:"center",marginRight:20,marginTop:20}} onPress={()=>props.navigation.navigate("DevicesScreen")}>
                   <Image style={{width:50,height:42}}
                   source={require("../../assets/icons/device.png")}/>
               </TouchableOpacity>:
                <View style={{alignSelf:"center",marginRight:20,marginTop:20}} />
                }
               
               
            </View>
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

            <View style={{borderColor:"#E5E1E6",height:'50%',margin:12,marginLeft:25,marginRight:25,alignContent:"space-between",flexWrap:"wrap",flexDirection:"row",justifyContent:"center"}}>
               <View style={{width:"42%",alignSelf:"center",backgroundColor:'#43464B',height:"55%",margin:10,justifyContent:"center"}}>
                   <Text style={{fontSize:52,color:"#8DC9AA",textAlign:'center'}}>{
                       metrics.heartRate
                    }</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:"center"}}>Heart Rate</Text>
                </View> 
                <View style={{width:"42%",alignSelf:"center",backgroundColor:'#43464B',height:"55%",marginLeft:10,marginRight:10,justifyContent:"center"}}>
                   <Text style={{fontSize:52,color:"#E3A69F",textAlign:"center"}}>{
                       metrics.heartRateVariability
                       }</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:'center'}}>{"Heart Rate\nVariability\n(HRV)"}</Text>
                </View> 
                <View style={{width:"42%",alignSelf:"center",backgroundColor:'#43464B',height:"55%",marginLeft:10,marginRight:10,justifyContent:"center"}}>
                   <Text style={{fontSize:52,color:"#E3A69F",textAlign:'center'}}>42</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:'center'}}>Movement</Text>
                </View> 
                <View style={{width:"42%",alignSelf:"center",backgroundColor:'#43464B',height:"55%",marginLeft:10,marginRight:10,justifyContent:"center"}}>
                   <Text style={{fontSize:52,color:"#D63031",textAlign:'center'}}>90</Text>
                   <Text style={{fontSize:18,color:"#D63031",textAlign:'center'}}>over</Text>
                   <Text style={{fontSize:52,color:"#D63031",textAlign:'center'}}>50</Text>
                   <Text style={{fontSize:14,color:"white",textAlign:'center'}}>{"Blood\nPressure"}</Text>
                </View> 
               {
                   userManager.getUserType() === "Patient"?
                   <View style={{width:"100%"}}>
                   <TouchableOpacity style={{marginTop:10,alignSelf:"flex-end",marginRight:40}} onPress={()=>props.navigation.navigate("PatientDashboardSettingsScreen")}>
                       <Image source={require("../../assets/icons/settings.png")} style={{height:27,width:27,alignSelf:"flex-end"}}/>
                   </TouchableOpacity>
               </View>:<></>
               }
            </View>
            
            </ScrollView>
        </View>
    )
}
const mapStateToProps = state=>({
    userProfile:state.userDataStorageObject.userProfile,
    token: state.authRespObject.token,
    remoteUser: state.remoteUserObject.currentRemoteUser,
    connectedDevice: state.devicesObject.connectedDevice,
})
export default  connect(mapStateToProps,{
    store_user_information,
    update_auth_state,
    get_remote_user_data,
    setConnectedDevice
})(DashboardScreen)