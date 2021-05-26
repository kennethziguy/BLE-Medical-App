import React,{useEffect,useState} from 'react';
// import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {BLESignalProcessingBridge} from '../model/SignalComputation/BLESignalProcessingBridge'
import {View,Text,FlatList,Animated,SafeAreaView} from 'react-native';
import { ScrollView, TouchableOpacity } from 'react-native-gesture-handler';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import { LineChart } from 'react-native-svg-charts'
import {update_patient_biometric_parts} from '../redux/actions/BiometricsActions/actions'
import {update_auth_state} from '../redux/actions/AuthActions/authActions'
import { download_biometrics_part } from '../apis/centreProvider/CentreProvider';
import { max, min } from 'mathjs';
import NextPartIcon from './NextPartIcon';
import PrevPartIcon from './PrevPartIcon'
import NextSequenceIcon from './NextSequenceIcon'
import PrevSequenceIcon from './PrevSequenceIcon'
import moment from 'moment';
import { PinchGestureHandler, State } from 'react-native-gesture-handler'
import { scale } from 'react-native-size-matters';



function ProviderECGGraph(props){

    const totalSequenceParts = props.biometricParts.length;
    const DEFAULT = "Raw Signal";
    const HIGHPASS = "Baseline";
    const SMOOTHING = "Smoothing";
    const BASELINE_SMOOTHING = "Baseline & Smoothing"
   //Screen States
   const  [reversedData,setReversedData] =  useState(props.biometricParts);
   const [graphData,setGraphData] = useState([]);
   const [graphDataSections,setGraphDataSections] = useState([])
   const [graphDataSectionN,setGraphDataSectionN] = useState(0)
   const [biometricNPart,setBiometricNPart] = useState(0)
   const [sequencePart,setSequencePart] = useState(reversedData[biometricNPart])
   const [selectedFilter,setSelectedFilter] = useState(props.selectedFilter)
   const [filters,setFilters] = useState([
    DEFAULT,
    HIGHPASS,
    SMOOTHING,
    BASELINE_SMOOTHING
   ])
   const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))
    
   useEffect(()=>{
    // console.log("biometricNPart",biometricNPart)
       download_biometrics_part(props.token,sequencePart.sequence_id,sequencePart.seq_part_id,sequencePart.ass_id).then((result)=>{
           console.log("ProviderECGGraph:sequence_id ",result.seq_part_id)
           setSequencePart(result)
       })
   },[props.navigation,biometricNPart])

   useEffect(()=>{
       try{
        //    list_user_biometrics_parts(props.token,sequencePart.sequence_id,sequencePart.ass_id).then((data)=>{
        //     console.log("ProviderECGGraph: list_user_biometrics_parts",data)
        //    }).catch((err)=>{
        //        console.log("List sequence id failed",err)
        //    })
        // console.log("ProviderECGGraph: list_user_biometrics_parts",props.biometricParts)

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
        
        
        //  console.log("Final data to update",finalData)
        setGraphData(finalData)
    }catch(err){}
   
   },[sequencePart])
      
   useEffect(()=>{
       try{
        splitInto3secondsOfData([...graphData])
       }catch(err){}
   },[graphData])

    //    console.log("graphData total number",graphData.length)
       function splitInto3secondsOfData(wholeSignal = []){
           const sixSecondsBatches = [];
           const totalNumberOfValuesIn3Seconds = 990; // With 333HZ sample rate
          while(wholeSignal.length !== 0){
              sixSecondsBatches.push(wholeSignal.splice(0,totalNumberOfValuesIn3Seconds))

          } 
          setGraphDataSections(sixSecondsBatches)
        //   console.log("3 seconds of data batches",sixSecondsBatches)
        //   console.log("sixSecondsBatches length",sixSecondsBatches.length)
       }



       function processSignal(signal = []){
           console.log("props.selectedFilter",props.selectedFilter)
        const bleSignalBridge =  new BLESignalProcessingBridge()
        if(filters[props.selectedFilter] === DEFAULT){
          // console.log("raw",selectedFilter)
          return signal
        }else if (filters[props.selectedFilter] === HIGHPASS){
          // console.log("highpass")
          return bleSignalBridge.get_butterworth_highpass_filtered_ecg_signal(signal);
        }else if(filters[props.selectedFilter] === SMOOTHING){
         return bleSignalBridge.get_SG_smoothed_ecg_signal(signal)
        }
     }

    return(
        <View style={{flex:1}}>
           <SafeAreaView style={{flex:1}}>
           <View style={{flexDirection:"row",justifyContent:"center",marginBottom:scale(8)}}>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#FF9E15",padding:scale(5),borderRadius:scale(10)}}>Start Time: {moment(sequencePart.start_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#FF9E15",padding:scale(5),borderRadius:scale(10)}}>End Time: {moment(sequencePart.end_time).format("hh:mm:ss")}</Text>
                <Text style={{color:"white",alignSelf:"center",marginLeft:scale(10),marginRight:scale(10),fontSize:scale(12),fontWeight:"bold",backgroundColor:"#404CCC",padding:scale(5),borderRadius:scale(10)}}>Part: {graphDataSectionN+ 1}/{graphDataSections.length}</Text>
            </View>
            <View style={{flex:2}}>
               <View style={{flexDirection:"row",flex:1}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center",height:scale(20),marginTop:"10%"},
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
                            style={{ alignSelf:"center",width:graphDataSections.length > 0 ?scale(graphDataSections[graphDataSectionN].length * 3):scale(200),borderLeftWidth:scale(2),borderBottomWidth:scale(2),borderColor:"white"}}
                            data={graphDataSections.length > 0 ?processSignal(graphDataSections[graphDataSectionN]):[]}
                            svg={{ 
                                stroke: '#8DC9AA' ,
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
                    setSequencePart(props.biometricParts[bioPart])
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
                       setSequencePart(props.biometricParts[bioPart])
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
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
    biometricParts: state.biometricParts.biometricParts,
    token:state.authRespObject.token,
    
  })
export default connect(mapStateToProps,{setConnectedDevice,update_patient_biometric_parts,update_auth_state})(ProviderECGGraph);