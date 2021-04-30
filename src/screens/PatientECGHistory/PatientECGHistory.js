import React,{useEffect,useState} from 'react'
import { View, Text,Image,FlatList,Animated } from 'react-native'
import { download_biometrics_part } from '../../apis/centrePatient/CentrePatient'
import {  TouchableOpacity } from 'react-native-gesture-handler';
import { LockOrientationInLandscape,LockOrientationToPortrait } from '../ScreenOrientations'
import NextPartIcon from '../../components/NextPartIcon';
import PrevPartIcon from '../../components/PrevPartIcon'
import NextSequenceIcon from '../../components/NextSequenceIcon'
import PrevSequenceIcon from '../../components/PrevSequenceIcon'
import moment from 'moment';
import { LineChart } from 'react-native-svg-charts'
import {Divider,Avatar,ListItem} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {scale} from 'react-native-size-matters'
import { BLESignalProcessingBridge } from '../../model/SignalComputation/BLESignalProcessingBridge';
import { PinchGestureHandler, State } from 'react-native-gesture-handler'
import {connect} from 'react-redux'
import { get_profile_img } from '../../apis/userprofile/Profile';
import { set_selected_provider_img } from '../../redux/actions/UserDataStorageActions/actions';

 function PatientECGHistory(props) {
    const DEFAULT = "Raw Signal";
    const HIGHPASS = "Baseline";
    const SMOOTHING = "Smooth Filter";
    const BASELINE_SMOOTHING = "Baseline & Smoothing"

    const totalSequenceParts = props.route.params.bioparts.length;
    const [biometricParts,setBioMetricsParts] = useState(props.route.params.bioparts)
    const [token,setToken] = useState(props.route.params.token)
    const [graphData,setGraphData] = useState([]);
    const [graphDataSections,setGraphDataSections] = useState([])
    const [graphDataSectionN,setGraphDataSectionN] = useState(0)
    const [biometricNPart,setBiometricNPart] = useState(0)
    const [sequencePart,setSequencePart] = useState(biometricParts[biometricNPart])
    const [userManager,setUserManager] = useState(new MainUserManagement(props.userProfile))
    const [selectedFilter,setSelectedFilter] = useState(0)
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [providerImg,setProviderImg] = useState(props.providerImg)
    const [filters,setFilters] = useState([
        DEFAULT,
        HIGHPASS,
        SMOOTHING,
        BASELINE_SMOOTHING
       ])
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    useEffect(() => {

        // console.log("biometricParts",biometricParts)
        const subscribe = props.navigation.addListener('focus', () => {
          
          LockOrientationInLandscape()     
        });
        
        const unsubscribe = props.navigation.addListener('blur', () => {
          LockOrientationToPortrait()
          
        });
    
        
        download_biometrics_part(token,sequencePart.sequence_id,sequencePart.seq_part_id).then((result)=>{
            // console.log("PatientECGHistory:sequence_id ",result)
            setSequencePart(result)
        })
       
        return ()=>{subscribe,unsubscribe};
      }, [props.navigation,biometricNPart]);

      useEffect(()=>{
        try{
         let signal = sequencePart.bios.ecg_0.signals.split("|");
         // console.log("sequencePart",sequencePart)
         // console.log("individual batches",signal.length)
 
         const result = [];
         if(Array.isArray(signal)){
             signal.forEach((value)=>{
                 const stringData =   value.split(",");
                 stringData.forEach((d)=>{
                     result.push(parseInt(d))
                 })
                
             })
         }else{
             signal = sequencePart.bios.ecg_0.signals.split(",");
             signal.forEach((value)=>{
                 result.push(Number(value))
             })
         }
         const finalData = result.filter(data => !isNaN(data));
         
         
          console.log("Final data to update",finalData)
         setGraphData(finalData)
     }catch(err){}
    
    },[sequencePart])

    useEffect(()=>{
        try{
         splitInto3secondsOfData([...graphData])
        }catch(err){}
    },[graphData])

    function splitInto3secondsOfData(wholeSignal = []){
        const sixSecondsBatches = [];
        const totalNumberOfValuesIn3Seconds = 990; // With 333HZ sample rate
       while(wholeSignal.length !== 0){
           sixSecondsBatches.push(wholeSignal.splice(0,totalNumberOfValuesIn3Seconds))

       } 
       setGraphDataSections(sixSecondsBatches)
     
    }

    const keyExtractor = (item, index) => index.toString()

  const renderItem = ({ item,index }) => (
   
     <ListItem bottomDivider containerStyle={{backgroundColor:index === selectedFilter?"#8DC9AA":"white",borderRadius:10,margin:1}} onPress={()=>{
       console.log("renderItem selected",index)
      //  filterPos = index;
       setSelectedFilter(index)
     }}>
       <ListItem.Content>
         <ListItem.Title style={{fontSize:scale(10),textAlign:"center",alignSelf:"center"}}>{item}</ListItem.Title>
       </ListItem.Content>
     </ListItem>
   )
   function processSignal(signal = []){
      const bleSignalBridge =  new BLESignalProcessingBridge()
      if(filters[selectedFilter] === DEFAULT){
        // console.log("raw",selectedFilter)
        return signal
      }else if (filters[selectedFilter] === HIGHPASS){
        // console.log("highpass")
        return bleSignalBridge.get_butterworth_highpass_filtered_ecg_signal(signal);
      }else if(filters[selectedFilter] === SMOOTHING){
       return bleSignalBridge.get_SG_smoothed_ecg_signal(signal)
      }
   }



    return (
         <View style={{flex:1,backgroundColor:"black"}}>
             <View style={{flexDirection:"row",alignItems:"center"}}>
              <TouchableOpacity style={{alignSelf:"center",marginLeft:20}} onPress={()=>props.navigation.goBack()}>
                  <Image style={{width:40,height:32}} source={require("../../assets/icons/left-arrow.png")}/>
              </TouchableOpacity>
              <View style={[{flex:1,marginBottom:20,marginLeft:-20}]}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:77,width:224,}}/>
                <Divider style={{height:2,marginRight:45,marginLeft:45}}/>
            </View>

            <FlatList
            keyExtractor={keyExtractor}
            data={[
                DEFAULT,
                HIGHPASS,
                SMOOTHING
                
              ]}
            horizontal= {true}
            renderItem={renderItem}
          style={{flex:1,marginTop:5,padding:10}}
          />
            <View style={{flexDirection:"row",justifyContent:"flex-end",flex:1}}>
                 {
                   userManager.getUserType() === "Provider"? 
                   <Avatar
                   rounded
                   source={remoteUserManager.getRemoteUser_profile_picture()}
                   containerStyle={{marginTop:20,marginStart:-20}}
                   size='medium'
                   />
                  :
                   <>
                     <Avatar
                      rounded
                      source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../../assets/icons/dummy_profile_pic.png")}
                      containerStyle={{marginTop:20}}
                      size='medium'
                          />
                    <Avatar 
                        rounded
                        source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../../assets/icons/doctor.png")}
                        containerStyle={{marginTop:20,marginStart:-20}}
                        size='medium'
                        />
                   </>
                 }
              </View>
            
          </View>

            <View style={{flexDirection:"row",justifyContent:"center",marginBottom:8}}>
                <Text style={{color:"white",alignSelf:"center",marginLeft:10,marginRight:10,fontSize:16,fontWeight:"bold",backgroundColor:"#FF9E15",padding:5,borderRadius:10}}>Start Time: {moment(sequencePart.start_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:10,marginRight:10,fontSize:16,fontWeight:"bold",backgroundColor:"#FF9E15",padding:5,borderRadius:10}}>End Time: {moment(sequencePart.end_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:10,marginRight:10,fontSize:16,fontWeight:"bold",backgroundColor:"#404CCC",padding:5,borderRadius:10}}>Part: {graphDataSectionN+ 1}/{graphDataSections.length}</Text>
            </View>
            <View style={{flex:2}}>
               <View style={{flexDirection:"row",flex:1}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:20,marginTop:"10%"},
                    {transform: [{ rotate: '-90deg'}]}
                   
                ]}>mVolts</Text>
                <PinchGestureHandler
                onGestureEvent={Animated.event(
                      [
                        {
                          nativeEvent: { scale: scaleGraph }
                        }
                      ],
                      {
                        useNativeDriver: true
                      }
                    )}
                onHandlerStateChange={(event)=>{
                  if (event.nativeEvent.oldState === State.ACTIVE) {
                      Animated.spring(scaleGraph, {
                        toValue: 1,
                        useNativeDriver: true
                      }).start()
                    }
                }}
                >
                   <Animated.ScrollView 
                   horizontal={true}
                    showsHorizontalScrollIndicator={false} 
                   
                    showsHorizontalScrollIndicator={true}
                    indicatorStyle='white'
                    style={{
                      transform:[{scale:scaleGraph}]
                    }}
                   >
                   <LineChart
                              style={{ alignSelf:"center",width:graphDataSections.length > 0 ?graphDataSections[graphDataSectionN].length * 3:200,borderLeftWidth:2,borderBottomWidth:2,borderColor:"white"}}
                              data={graphDataSections.length > 0 ?processSignal(graphDataSections[graphDataSectionN]):[]}
                              svg={{ 
                                  stroke: '#8DC9AA' ,
                                  scale:0,
                                  
                              }}
                            
                                      />
                               
                   </Animated.ScrollView>
                   </PinchGestureHandler>
               </View>
               <Text style={{color:"white",textAlign:"center",marginRight:30,justifyContent:"flex-end"}}>Time(ms)</Text>
                <View style={{flexDirection:"row",alignSelf:"center",marginTop:10,marginRight:30}} >
                
                <TouchableOpacity onPress={()=>{
                   const bioPart = biometricNPart - 1;
                   if(bioPart > -1){
                    setSequencePart(biometricParts[bioPart])
                    setBiometricNPart(bioPart)
                    setGraphDataSectionN(0)
                   }
                   
               }} style={{width:30,height:30}}
               disabled={biometricNPart === 0?true:false}>
                   <PrevSequenceIcon height={20} style={{alignSelf:"center"}} fill={biometricNPart === 0?"grey":"#8DC9AA"}/>
                   
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                   const part = graphDataSectionN - 1;
                //    console.log(" current graphDataSections",part)
                //    console.log("Total secttions",graphDataSections.length)

                   if(part > -1){
                    setGraphDataSectionN(part)
                  
                   
                   }
                   
               }} style={{width:30,height:30,marginLeft:30}}
               disabled={graphDataSectionN  === 0?true:false}>
                   <PrevPartIcon height={20} style={{alignSelf:"center"}} fill={graphDataSectionN  === 0?"grey":"white"}/>
                   
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                   const part = graphDataSectionN + 1;
                //    console.log(" current graphDataSections",part)
                //    console.log("Total secttions",graphDataSections.length)

                   if(part < graphDataSections.length){
                    setGraphDataSectionN(part)
                  
                   
                   }
                   
               }} style={{width:30,height:30,marginLeft:10}}
                disabled={graphDataSectionN + 1 === graphDataSections.length?true:false}>
                   <NextPartIcon height={20} style={{alignSelf:"center"}} fill={graphDataSectionN + 1 === graphDataSections.length?"grey":"white"}/>
                   
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                   const bioPart = biometricNPart + 1;
                   if(bioPart < totalSequenceParts){
                    //    console.log("bioPart",bioPart)
                       setSequencePart(biometricParts[bioPart])
                    setBiometricNPart(bioPart)
                    
                    setGraphDataSectionN(0)
                   }
                   
               }}
               disabled={biometricNPart + 1 === totalSequenceParts?true:false}
             style={{width:30,height:30,marginLeft:30}}
               >
                   <NextSequenceIcon height={20} style={{alignSelf:"center"}} fill={biometricNPart + 1 === totalSequenceParts?"grey":"#8DC9AA"}/>
                   
               </TouchableOpacity>
                </View>
            </View>
             
           
        </View>
    )
}
const mapStateToProps = state=>({
profilePicture:state.userDataStorageObject.profilePicture,
providerImg:state.providerReducer.selectedProviderImg
})
export default connect(mapStateToProps,{get_profile_img,set_selected_provider_img})(PatientECGHistory)
