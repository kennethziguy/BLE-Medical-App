import React,{useEffect,useState} from 'react';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import { Chart, VerticalAxis, HorizontalAxis, Line } from 'react-native-responsive-linechart'
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {Alert,View,Text} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar,Overlay,Slider,Button } from 'react-native-elements';
import * as ScreenOrientation from 'expo-screen-orientation';
import {connect} from 'react-redux';
import { setConnectedDevice} from '../redux/actions/DeviceActions/actions';
import BLESampleRate from '../model/BLEUtils/BLESampleRate';
import {DataPersister} from '../database/DataPersister'
import {TempLocalDatabase} from '../database/TempLocalDatabase'
import { LineChart,XAxis,YAxis } from 'react-native-svg-charts'

const grapPlotter = new GraphPlotter();



function ECGGraph(props){
   //Screen States
   const [graphData,setGraphData] = useState([2039,1903,2389,1200,2000,1630,2103]);
  


      
        function updateUI(base64Value){
          
            const graphValue = convertBinaryToInt(base64Value);

            //persist the raw ecg data
            // dataPersister.collect_raw_ecg_signal(graphValue);
            
            //Plot the data 
                const tempData = [];  
                 
                grapPlotter.displayECGData(graphValue).forEach(ele=>{
                   tempData.push(ele);
                 })
                setGraphData(tempData);
            
                
           }

      
       
      
    return(
        <View style={{flex:1}}>
            <View style={{flex:2}}>
               <View style={{flexDirection:"row",flex:1}}>
                <Text style={[
                    {color:"white",textAlign:"center",justifyContent:"center"},
                   
                ]}>mVolts</Text>
                    <LineChart
                        style={{ height: "100%", width: '89%',alignSelf:"center", backgroundColor: 'black',borderLeftWidth:2,borderBottomWidth:2,borderColor:"grey"}}
                        data={graphData}
                        svg={{ 
                            stroke: '#8DC9AA' ,
                            scale:2,
                            
                        }}
                        contentInset={{ top: 20, bottom: 20 }} >
                
                    </LineChart>
               </View>
               <Text style={{color:"white",textAlign:"right",marginRight:30,justifyContent:"flex-end"}}>Time(ms)</Text>
            </View>
             
           
        </View>
       
    )


}
const mapStateToProps = state =>({
    connectedDevice: state.devicesObject.connectedDevice,
  })
export default connect(mapStateToProps,{setConnectedDevice})(ECGGraph);