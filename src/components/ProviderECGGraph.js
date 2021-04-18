import React,{useEffect,useState} from 'react';
// import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {View,Text,FlatList} from 'react-native';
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



function ProviderECGGraph(props){

    const totalSequenceParts = props.biometricParts.length;
    
   //Screen States
   const  [reversedData,setReversedData] =  useState(props.biometricParts);
   const [graphData,setGraphData] = useState([]);
   const [graphDataSections,setGraphDataSections] = useState([])
   const [graphDataSectionN,setGraphDataSectionN] = useState(0)
   const [biometricNPart,setBiometricNPart] = useState(0)
   const [sequencePart,setSequencePart] = useState(reversedData[biometricNPart])
//    console.log(`biometricNPart ${biometricNPart},graphDataSectionN ${graphDataSectionN}`)
    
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
function getMaxX(){
    const dataX = [];
    graphData.forEach((value)=>{
        dataX.push(value.x)
    })
    let maxX = max(dataX);
    let minX = min(dataX);
    if(minX === maxX){
        maxX = minX + 1;
    }
    console.log("getMaxX: maxX",maxX)
    console.log("getMaxX: minX",minX)
    return maxX 
}

function getMinX(){
    const dataX = [];
    graphData.forEach((value)=>{
        dataX.push(value.x)
    })
    const minX = min(dataX);
    console.log("getMinX: minX",minX)

    return minX
}

function getMaxY(){
    const dataY = [];
    graphData.forEach((value)=>{
        dataY.push(value.y)
    })
    let maxY = max(dataY);
    let minY = min(dataY);
    if(maxY === minY){
        maxY = minY + 1
    }
    console.log('getMaxY: maxY',maxY)
    console.log('getMaxY: minY',minY)
    return maxY
}
function getMinY(){
    const dataY = [];
    graphData.forEach((value)=>{
        dataY.push(value.y)
    })
    let minY = min(dataY)
    console.log('minY',minY)

    return minY
}
function getSize(){
    const size = parseInt(graphData.length/5);
    // console.log("parseInt((getMaxX() + getMinX())/2)",size)
    return size;
}
const isCloseToBottom = ({layoutMeasurement, contentOffset, contentSize}) => {
    const paddingToBottom = 20;
    return layoutMeasurement.height + contentOffset.y >= contentSize.height - paddingToBottom;
  };
    return(
        <View style={{flex:1}}>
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
            
                <ScrollView horizontal={true}
                    showsHorizontalScrollIndicator={false} 
                    scrollEventThrottle={400}
                    pinchGestureEnabled={true}
                    pagingEnabled={true}
                    persistentScrollbar={true}
                    showsHorizontalScrollIndicator={true}
                    indicatorStyle='white'
                    >
                    <LineChart
                            style={{ alignSelf:"center",width:graphDataSections.length > 0 ?graphDataSections[graphDataSectionN].length * 3:200,borderLeftWidth:2,borderBottomWidth:2,borderColor:"white"}}
                            data={graphDataSections.length > 0 ?graphDataSections[graphDataSectionN]:[]}
                            svg={{ 
                                stroke: '#8DC9AA' ,
                                scale:0,
                                
                            }}
                           
                                    />
                            
                </ScrollView>
                    
               </View>
               <Text style={{color:"white",textAlign:"center",marginRight:30,justifyContent:"flex-end"}}>Time(ms)</Text>
                <View style={{flexDirection:"row",alignSelf:"center",marginTop:10,marginRight:30}} >
                
                <TouchableOpacity onPress={()=>{
                   const bioPart = biometricNPart - 1;
                   if(bioPart > -1){
                    setSequencePart(props.biometricParts[bioPart])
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
                       setSequencePart(props.biometricParts[bioPart])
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
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
    biometricParts: state.biometricParts.biometricParts,
    token:state.authRespObject.token,
    
  })
export default connect(mapStateToProps,{setConnectedDevice,update_patient_biometric_parts,update_auth_state})(ProviderECGGraph);