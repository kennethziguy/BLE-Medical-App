import React,{useEffect,useState} from 'react';
import {BLEDevice} from '../model/BLEUtils/BLEDevice';
import { GraphTimer } from '../model/GraphUtils/GraphTimer';
import {convertBinaryToInt} from '../model/BLEUtils/BinaryToInt';
import {LineChart} from "react-native-chart-kit";
import {GraphPlotter} from '../model/GraphUtils/GraphPlotter'
import {Alert,Dimensions,View} from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import { Avatar } from 'react-native-elements';


// import RnBgTask from 'react-native-bg-thread';



const grapPlotter = new GraphPlotter();

export default function ECGGraph(props){
  const [graphData,setGraphData] = useState([]);
  const [play,setPlay] = useState(true);
  const [connectedDevice,setDevice] = useState(new BLEDevice(props.device));



   //Hooks

   
     useEffect(() => {
     
       const unsubscribeBlur = props.navigation.addListener("blur",()=>{
           connectedDevice.stopReadingECGData();
        })
   
   
       return ()=>{
         unsubscribeBlur
       };
     }, [props.navigation]);
    
     useEffect(()=>{
       startReadingECG(play);

     },[play])
    
     
   //Methods
     
       function updateUI(base64Value){
         
           const graphValue = convertBinaryToInt(base64Value);
           
               const tempData = [];  
                
               grapPlotter.displayECGData(graphValue).forEach(ele=>{
                  tempData.push(ele);
                })

               //  console.log("tempData",tempData);
                 setGraphData(tempData);
           
               
          }

       function getXOrigin(){
           if(graphData.length > 0){
               return graphData[0].x;
           }else{
               return 0;
           }
       }

       function getYOrigin(){
           if(graphData.length > 0){
               return graphData[0].y;
           }else{
               return 0;
           }
       }

    
       function startReadingECG(isReadingECG){
       
          if(isReadingECG === true){ // Start reading ecg
           connectedDevice.readECGData((err,ecgValue)=>{
               
               
               if(err === null && ecgValue){
                   // WriteBLEValues(convertBinaryToInt(ecgValue));
                   updateUI(ecgValue);

               }else{
                   // connectedDevice.stopReadingECGData();
                   //Display error to user 
                   Alert.alert(err);
               }
           })
          }else{ //disconnect from device to stop reading ecg
              connectedDevice.stopReadingECGData();
             
              Alert.alert("Disconnection from metronome device was successful")

              
          }
          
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
                                    var tempPlayState = !play;
                                    setPlay(tempPlayState)
                                }}
                            />
        </TouchableOpacity>
        </View>
    )


}