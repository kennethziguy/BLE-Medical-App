import React,{useEffect,useState} from 'react';
import {BLEDevice} from '../model/BLEUtils/BLEDevice';
import { GraphTimer } from '../model/GraphUtils/GraphTimer';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import {LineChart} from "react-native-chart-kit";
import {GraphPlotter} from '../model/GraphUtils/GraphPlotterThree'
import {Alert,Dimensions,View} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar } from 'react-native-elements';


// import RnBgTask from 'react-native-bg-thread';



const grapPlotter = new GraphPlotter();

export default function ECGGraph(props){
      //Variables
   const connectedDevice = new BLEDevice(props.device);
   //Screen States
   const [graphData,setGraphData] = useState([]);
   const [replay,setReplay] = useState(false);


    //Hooks
    useEffect(() => {
        console.log("repeating screen")
    
            // const timer = new GraphTimer();
            // timer.beginTimer();
            connectedDevice.readECGData((err,ecgValue)=>{
             // console.log("timer.shouldRestart()",timer.shouldRestart())
            
                
                if(err === null && ecgValue){
                    // WriteBLEValues(convertBinaryToInt(ecgValue));
                    updateUI(ecgValue);

                }else{
                    connectedDevice.stopReadingECGData();
                   //Display error to user
                   console.log("error",typeof err) 
                   Alert.alert(err);
                }
          
    
        })
    
    
        const unsubscribeBlur = props.navigation.addListener("blur",()=>{
        //   console.log("removing everything")
           connectedDevice.stopReadingECGData();
         })
    
    
        return ()=>{
          unsubscribeBlur
        };
      }, [replay]);
    
      
     
      
      
        function updateUI(base64Value){
          
            const graphValue = convertBinaryToInt(base64Value);
            
                const tempData = [];  
                 
                grapPlotter.displayECGData(graphValue).forEach(ele=>{
                   tempData.push(ele);
                 })


                  setGraphData(tempData);
            

           }

      

    return(
        <View style={{flex:1}}>
          
            <LineChart
    data={{
      labels: [],
      datasets: [
        {
          data: graphData.length == 0 ? [0]: graphData
        }
      ]
    }}
    width={Dimensions.get("window").width} // from react-native
    height={220}
    yAxisLabel=""
    yAxisSuffix=""
    withDots={false}
    chartConfig={{
      backgroundColor: "#F2F2F2",
      backgroundGradientFrom: "#F2F2F2",
      backgroundGradientTo: "#F2F2F2",
      decimalPlaces: 0, // optional, defaults to 2dp
      color: (opacity = 1) => `#FF8E00`,
     
      propsForHorizontalLabels:{
        scaleX:1,
      }
    }}
    style={{
      margin: 1,
    }}
    
    
  />
           
       
    <TouchableOpacity>
          <Avatar containerStyle={{alignSelf:"center",width:37,height:37,margin:5,marginBottom:10}} size="small"
                      rounded
                      source={require("../assets/icons/playButton.png")}
                        onPress={()=>{
                          var toReplay = null;
                          toReplay = !replay;
                          console.log("button pressed",toReplay);
                          setReplay(toReplay);

                        }}
                      />
        </TouchableOpacity>
        </View>
    )


}