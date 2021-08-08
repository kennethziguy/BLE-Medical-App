import React,{useEffect,useState} from 'react'
import { View, Text,Image,FlatList,Animated,SafeAreaView } from 'react-native'
import { download_biometrics_part } from '../../apis/centrePatient/CentrePatient'
import {  TouchableOpacity } from 'react-native-gesture-handler';
import { LockOrientationInLandscape,LockOrientationToPortrait } from '../ScreenOrientations'
import NextPartIcon from '../../components/NextPartIcon';
import PrevPartIcon from '../../components/PrevPartIcon'
import NextSequenceIcon from '../../components/NextSequenceIcon'
import PrevSequenceIcon from '../../components/PrevSequenceIcon'
import moment from 'moment';
import { LineChart } from 'react-native-svg-charts'
import {Divider,Avatar,ListItem,Card} from 'react-native-elements'
import {MainUserManagement} from "../../model/UserManagement/MainUserManagement"
import {scale} from 'react-native-size-matters'
import { BLESignalProcessingBridge, BLESignalProcessingBridgeConstants } from '../../model/SignalComputation/BLESignalProcessingBridge';
import { PinchGestureHandler, State } from 'react-native-gesture-handler'
import {connect} from 'react-redux'
import { get_profile_img } from '../../apis/userprofile/Profile';
import { set_selected_provider_img } from '../../redux/actions/UserDataStorageActions/actions';
import { Pressable,Dimensions } from 'react-native';
import {ECGUtils} from "../../model/SignalComputation/utils";
import { chooseSignalComputation } from '../../redux/actions/SignalComputation/actions';

const {height} = Dimensions.get('screen');
const bleSignalBridge =  new BLESignalProcessingBridge()

 function PatientECGHistory(props) {

    const userManager = new MainUserManagement(props.userProfile)
    const totalSequenceParts = props.route.params.bioparts.length;

    const [biometricParts,setBioMetricsParts] = useState(props.route.params.bioparts)
    const [token,setToken] = useState(props.route.params.token)
    const [graphData,setGraphData] = useState([]);
    const [graphDataSections,setGraphDataSections] = useState([])
    const [graphDataSectionN,setGraphDataSectionN] = useState(0)
    const [biometricNPart,setBiometricNPart] = useState(0)
    const [sequencePart,setSequencePart] = useState(biometricParts[biometricNPart])
    const [profilePicture,setProfilePicture] = useState(props.profilePicture)
    const [providerImg,setProviderImg] = useState(props.providerImg);
    const [displayedData,setDisplayed] = useState(BLESignalProcessingBridgeConstants.RAW_SIGNAL);
   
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
            setSequencePart(result)
        })
       
        return ()=>{subscribe,unsubscribe};
      }, [props.navigation,biometricNPart]);

      useEffect(()=>{
        try{
         let signal = sequencePart.bios.ecg_0.signals.split("|");
         
 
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
         
         
         setGraphData(finalData)
     }catch(err){}
    
    },[sequencePart])

    useEffect(()=>{
        try{
          splitInto5secondsOfData([...graphData])
        }catch(err){}
    },[graphData])

    function splitInto5secondsOfData(wholeSignal = []){
      
        const sixSecondsBatches = [];
        const totalNumberOfValuesIn5Seconds = ECGUtils.get_values_collected_at_time_x_in_string_batch(sequencePart.bios.ecg_0.signals.split("|")); // With 333HZ sample rate
       while(wholeSignal.length !== 0){
           sixSecondsBatches.push(wholeSignal.splice(0,totalNumberOfValuesIn5Seconds))

       } 
       setGraphDataSections(sixSecondsBatches)
     
    }

    const keyExtractor = (item, index) => index.toString()

  const renderItem = ({ item,index }) => (
   
     <ListItem bottomDivider containerStyle={{backgroundColor:index === props.signalType?"#8DC9AA":"white",borderRadius:scale(10),margin:scale(1)}} onPress={()=>{
      chooseSignalComputation(index)
     }}>
       <ListItem.Content>
         <ListItem.Title style={{fontSize:scale(10),textAlign:"center",alignSelf:"center"}}>{item}</ListItem.Title>
       </ListItem.Content>
     </ListItem>
   )
   function processSignal(signal = []){
    const start = new Date(sequencePart.start_time)
    start.setSeconds(start.getSeconds() + 5)
    const ehz = ECGUtils.estimate_hz(sequencePart.start_time,start.getTime(),signal.length)
      if(BLESignalProcessingBridgeConstants.RAW_SIGNAL === props.signalType){
        return bleSignalBridge.displayECGData(signal,BLESignalProcessingBridgeConstants.RAW_SIGNAL,ehz)
      }else if (BLESignalProcessingBridgeConstants.CARTOONY === props.signalType){
        return bleSignalBridge.displayECGData(signal,BLESignalProcessingBridgeConstants.CARTOONY,ehz);
      }else if(BLESignalProcessingBridgeConstants.SMOOTHING === props.signalType){
       return bleSignalBridge.displayECGData(signal,BLESignalProcessingBridgeConstants.SMOOTHING,ehz)
      }
   }



    return (
         <View style={{flex:1,backgroundColor:"black"}}>
             <SafeAreaView style={{flex:1}}>
             <View style={{flexDirection:"row",alignItems:"center"}}>
              <Pressable style={{alignSelf:"center",padding:scale(50),paddingRight:scale(10),zIndex:1}} onPressOut={()=>props.navigation.goBack()}>
                  <Image style={{width:scale(30),height:scale(32)}} source={require("../../assets/icons/left-arrow.png")}/>
              </Pressable>
              <View style={[{flex:1,marginBottom:scale(20),marginLeft:scale(3)}]}>
                <Image  source={require("../../assets/icons/company.png")} resizeMode='contain' style={{alignSelf:"center",height:scale(77),width:scale(224)}}/>
                <Divider style={{height:scale(2),marginRight:scale(20),marginLeft:scale(20)}}/>
            </View>

            <FlatList
            keyExtractor={keyExtractor}
            data={[
                "Raw",
                "Cartoony",
                "Smoothing"
                
              ]}
            horizontal= {true}
            renderItem={renderItem}
          style={{flex:scale(5),marginTop:scale(5),paddingRight:scale(100),paddingLeft:scale(20)}}
          />
            <View style={{flexDirection:"row",justifyContent:"flex-end",flex:1}}>
                 {
                   userManager.getUserType() === "Provider"? 
                   <Avatar
                   rounded
                   source={remoteUserManager.getRemoteUser_profile_picture()}
                   containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
                   size={scale(50)}
                   />
                  :
                   <>
                     <Avatar
                      rounded
                      source={typeof profilePicture === "string" && profilePicture.length > 0?{uri:"data:image/png;base64," + profilePicture}:require("../../assets/icons/dummy_profile_pic.png")}
                      containerStyle={{marginTop:scale(20)}}
                      size={scale(50)}
                          />
                    <Avatar 
                        rounded
                        source={typeof providerImg === "string" && providerImg.length > 0?{uri:"data:image/png;base64," + providerImg}:require("../../assets/icons/doctor.png")}
                        containerStyle={{marginTop:scale(20),marginStart:scale(-20)}}
                        size={scale(50)}
                        />
                   </>
                 }
              </View>
            
          </View>

            <View style={{flexDirection:"row",justifyContent:"center",marginBottom:scale(8)}}>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#FF9E15",padding:scale(5),borderRadius:scale(10)}}>Start Time: {moment(sequencePart.start_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#FF9E15",padding:scale(5),borderRadius:scale(10)}}>End Time: {moment(sequencePart.end_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#404CCC",padding:scale(5),borderRadius:scale(10)}}>Part: {graphDataSectionN+ 1}/{graphDataSections.length}</Text>
            </View>
            <View style={{flex:2,}}>
               <View style={{flexDirection:"row",flex:1}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(30),marginTop:scale(80)},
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
                              style={{ alignSelf:"center",width:height * 2,borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white"}}
                              data={graphDataSections.length > 0 ?processSignal(graphDataSections[graphDataSectionN]):[]}
                              svg={{ 
                                  stroke: '#8DC9AA',
                                  scale:0,
                                  
                              }}
                            />
                               
                   </Animated.ScrollView>
                   </PinchGestureHandler>
               </View>
               <Text style={{color:"white",textAlign:"center",marginRight:scale(30),justifyContent:"flex-end"}}>Time(ms)</Text>
                <View style={{flexDirection:"row",alignSelf:"center",marginTop:scale(10),marginRight:scale(30)}} >
                
                <TouchableOpacity onPress={()=>{
                   const bioPart = biometricNPart - 1;
                   if(bioPart > -1){
                    setSequencePart(biometricParts[bioPart])
                    setBiometricNPart(bioPart)
                    setGraphDataSectionN(0)
                   }
                   
               }} style={{width:scale(30),height:scale(30)}}
               disabled={biometricNPart === 0?true:false}>
                   <PrevSequenceIcon height={scale(20)} style={{alignSelf:"center"}} fill={biometricNPart === 0?"grey":"#8DC9AA"}/>
                   
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                   const part = graphDataSectionN - 1;
                //    console.log(" current graphDataSections",part)
                //    console.log("Total secttions",graphDataSections.length)

                   if(part > -1){
                    setGraphDataSectionN(part)
                  
                   
                   }
                   
               }} style={{width:scale(30),height:scale(30),marginLeft:scale(30)}}
               disabled={graphDataSectionN  === 0?true:false}>
                   <PrevPartIcon height={scale(20)} style={{alignSelf:"center"}} fill={graphDataSectionN  === 0?"grey":"white"}/>
                   
               </TouchableOpacity>
               <TouchableOpacity onPress={()=>{
                   const part = graphDataSectionN + 1;
                //    console.log(" current graphDataSections",part)
                //    console.log("Total secttions",graphDataSections.length)

                   if(part < graphDataSections.length){
                    setGraphDataSectionN(part)
                  
                   
                   }
                   
               }} style={{width:scale(30),height:scale(30),marginLeft:scale(10)}}
                disabled={graphDataSectionN + 1 === graphDataSections.length?true:false}>
                   <NextPartIcon height={scale(20)} style={{alignSelf:"center"}} fill={graphDataSectionN + 1 === graphDataSections.length?"grey":"white"}/>
                   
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
             style={{width:scale(30),height:scale(30),marginLeft:scale(30)}}
               >
                   <NextSequenceIcon height={scale(20)} style={{alignSelf:"center"}} fill={biometricNPart + 1 === totalSequenceParts?"grey":"#8DC9AA"}/>
                   
               </TouchableOpacity>
                </View>
            </View>
             
             </SafeAreaView>
           
        </View>
    )
    
}
const mapStateToProps = state=>({
profilePicture:state.userDataStorageObject.profilePicture,
providerImg:state.providerReducer.selectedProviderImg,
signalType:state.signalCompuationReducer.signalType

})
export default connect(mapStateToProps,{
  get_profile_img,
  set_selected_provider_img,
  chooseSignalComputation})(PatientECGHistory)
