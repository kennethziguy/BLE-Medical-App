import React,{useState,useEffect} from 'react'
import { View, Text,Animated,ScrollView,FlatList } from 'react-native'
import { Overlay,Slider,Button,Card,CheckBox,ListItem } from 'react-native-elements';
import BLESampleRate from '../model/BLEUtils/BLESampleRate';
import {FilterECG} from "../model/ECGUtils/ECGFilters";
import * as ScreenOrientation from 'expo-screen-orientation';


export default function GraphSettingsComponent(props) {
    const [sampleRate,setSampleRate] = useState(BLESampleRate.getSampleRate())
    const [filtersEventListener,setFilterEventListener] = useState(new FilterECG());

   
     //Methods
     const toggleOverlay = () => {
        props.setVisible(!props.visible);
    };
    function SavitzkyGolayComponent(props){
        const [windowSize,setWindowSize] = useState(FilterECG.SavitzkyGolay_windowSize)
        const [derivative,setDerivative] = useState(FilterECG.SavitzkyGolay_derivative);
        const [polynomial,setPolynomial] = useState(FilterECG.SavitzkyGolay_polynomial);
        const [select,setSelect] = useState(FilterECG.Filters_order.includes(FilterECG.Savitzky_Golay));

        console.log("FilterECG.Filters_order",FilterECG.Filters_order)
        return(
            <Card containerStyle={{margin:5}}>
                <Card.Title style={{fontSize:32}}>Savitzky-Golay Filter</Card.Title>
                <CheckBox
                    title='Select here'
                    checked={select}
                    onPress={()=>{
                        if(select === false){
                            FilterECG.Filters_order.push(FilterECG.Savitzky_Golay);
                        }else{
                            var index = FilterECG.Filters_order.indexOf(FilterECG.Savitzky_Golay);
                                if (index > -1) {
                                    FilterECG.Filters_order.splice(index, 1);
                                }
                        }
                        filtersEventListener.emit(FilterECG.pick_a_filter_listener,FilterECG.Filters_order)

                            
                        setSelect(!select);
                    }}
                    />
                <View style={{flex:1,margin:2}}>
                    <Text>window size: {windowSize}</Text>
                    <Slider
                        
                        minimumValue={1}
                        maximumValue={37}
                        style={{margin:5}}
                        step={2}
                        value={windowSize}
                        onValueChange={(value) =>{
                            if(value > polynomial){
                                FilterECG.SavitzkyGolay_windowSize = value;
                                setWindowSize(value)
                            }else{
                                console.log("The window size must be greater than the polynomial")
                            }
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>derivative: {derivative}</Text>
                    <Slider
                        
                        minimumValue={0}
                        style={{margin:5}}
                        step={1}
                        maximumValue={20}
                        value={derivative}
                        onValueChange={(value) =>{
                        FilterECG.SavitzkyGolay_derivative = value;
                        setDerivative(value)
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>polynomial: {polynomial}</Text>
                    <Slider  
                        minimumValue={0}
                        style={{margin:5}}
                        step={1}
                        maximumValue={10}
                        value={polynomial}
                        onValueChange={(value) =>{
                            if(value < windowSize ){
                                FilterECG.SavitzkyGolay_polynomial = value;
                            setPolynomial(value)
                            }else{
                                console.log("The window size must be greater than the polynomial")
                            }
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
            </Card>
        )
    }
    function HighPassFilterComponent(props){
        const [order,setOrder] = useState(FilterECG.HighPassFilter_order)
        const [sampleFrequency,setSampleFrequency] = useState(FilterECG.HighPassFilter_SamplingFrequency);
        const [cuttoffFrequency,setCuttoffFrequency] = useState(FilterECG.HighPassFilter_CuttOffFrequency);
        const [select,setSelect] = useState(FilterECG.Filters_order.includes(FilterECG.High_Pass_Filter));
        console.log("FilterECG.Filters_order",FilterECG.Filters_order)

        return(
            <Card containerStyle={{margin:5}}>
                <Card.Title style={{fontSize:32}}>High Pass Filter</Card.Title>
                <CheckBox
                    title='Select here'
                    checked={select}
                    onPress={()=>{
                        if(select === false){
                            FilterECG.Filters_order.push(FilterECG.High_Pass_Filter);
                        }else{
                            var index = FilterECG.Filters_order.indexOf(FilterECG.High_Pass_Filter);
                                if (index > -1) {
                                    FilterECG.Filters_order.splice(index, 1);
                                }
                        }
                        filtersEventListener.emit(FilterECG.pick_a_filter_listener,FilterECG.Filters_order)

                            
                        setSelect(!select);
                    }}
                    />
                <View style={{flex:1,margin:2}}>
                    <Text>order: {order}</Text>
                    <Slider
                        
                        minimumValue={0}
                        maximumValue={12}
                        style={{margin:5}}
                        step={1}
                        value={order}
                        onValueChange={(value) =>{
                            FilterECG.HighPassFilter_order = value;
                            setOrder(value)
                           
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Sampling Frequency: {sampleFrequency}</Text>
                    <Slider
                        
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={sampleFrequency}
                        onValueChange={(value) =>{
                        FilterECG.HighPassFilter_SamplingFrequency = value;
                        setSampleFrequency(value)
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Cutoff frequency: {cuttoffFrequency}</Text>
                    <Slider  
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={cuttoffFrequency}
                        onValueChange={(value) =>{
                           
                            FilterECG.HighPassFilter_CuttOffFrequency = value;
                            setCuttoffFrequency(value)
                           
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
            </Card>
        )
    }

    function LowPassFilterComponent(props){
        const [order,setOrder] = useState(FilterECG.LowPassFilter_order)
        const [sampleFrequency,setSampleFrequency] = useState(FilterECG.LowPassFilter_SamplingFrequency);
        const [cuttoffFrequency,setCuttoffFrequency] = useState(FilterECG.LowPassFilter_CuttOffFrequency);
        const [select,setSelect] = useState(FilterECG.Filters_order.includes(FilterECG.Low_Pass_Filter));
        console.log("FilterECG.Filters_order",FilterECG.Filters_order)

        return(
            <Card containerStyle={{margin:5}}>
                <Card.Title style={{fontSize:32}}>Low Pass Filter</Card.Title>
                <CheckBox
                    title='Select here'
                    checked={select}
                    onPress={()=>{
                        if(select === false){
                            FilterECG.Filters_order.push(FilterECG.Low_Pass_Filter);
                        }else{
                            var index = FilterECG.Filters_order.indexOf(FilterECG.Low_Pass_Filter);
                                if (index > -1) {
                                    FilterECG.Filters_order.splice(index, 1);
                                }
                        }
                        filtersEventListener.emit(FilterECG.pick_a_filter_listener,FilterECG.Filters_order)

                        setSelect(!select);
                    }}
                    />
                <View style={{flex:1,margin:2}}>
                    <Text>order: {order}</Text>
                    <Slider
                        
                        minimumValue={0}
                        maximumValue={12}
                        style={{margin:5}}
                        step={1}
                        value={order}
                        onValueChange={(value) =>{
                            FilterECG.LowPassFilter_order = value;
                            setOrder(value)
                           
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Sampling Frequency: {sampleFrequency}</Text>
                    <Slider
                        
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={sampleFrequency}
                        onValueChange={(value) =>{
                        FilterECG.LowPassFilter_SamplingFrequency = value;
                        setSampleFrequency(value)
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Cutoff frequency: {cuttoffFrequency}</Text>
                    <Slider  
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={cuttoffFrequency}
                        onValueChange={(value) =>{
                           
                            FilterECG.LowPassFilter_CuttOffFrequency = value;
                            setCuttoffFrequency(value)
                           
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
            </Card>
        )
    }
    function NotchFilterComponent(props){
        const [order,setOrder] = useState(FilterECG.NotchFilter_order)
        const [sampleFrequency,setSampleFrequency] = useState(FilterECG.NotchFilter_SamplingFrequency);
        const [cuttoffFrequency,setCuttoffFrequency] = useState(FilterECG.NotchFilter_CuttOffFrequency);
        const [bandwidth,setBandwidth] = useState(FilterECG.NotchFilter_Bandwidth);
        const [select,setSelect] = useState(FilterECG.Filters_order.includes(FilterECG.Notch));
        console.log("FilterECG.Filters_order",FilterECG.Filters_order)

        return(
            <Card containerStyle={{margin:5}}>
                <Card.Title style={{fontSize:32}}>Notch Filter</Card.Title>
                <CheckBox
                    title='Select here'
                    checked={select}
                    onPress={()=>{
                        if(select === false){
                            FilterECG.Filters_order.push(FilterECG.Notch);
                        }else{
                            var index = FilterECG.Filters_order.indexOf(FilterECG.Notch);
                                if (index > -1) {
                                    FilterECG.Filters_order.splice(index, 1);
                                }
                        }
                        filtersEventListener.emit(FilterECG.pick_a_filter_listener,FilterECG.Filters_order)
                            
                        setSelect(!select);
                    }}
                    />
                <View style={{flex:1,margin:2}}>
                    <Text>order: {order}</Text>
                    <Slider
                        
                        minimumValue={0}
                        maximumValue={12}
                        style={{margin:5}}
                        step={1}
                        value={order}
                        onValueChange={(value) =>{
                            FilterECG.NotchFilter_order = value;
                            setOrder(value)
                           
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Sampling Frequency: {sampleFrequency}</Text>
                    <Slider
                        
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={sampleFrequency}
                        onValueChange={(value) =>{
                        FilterECG.NotchFilter_SamplingFrequency = value;
                        setSampleFrequency(value)
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>Cutoff frequency: {cuttoffFrequency}</Text>
                    <Slider  
                        minimumValue={50}
                        style={{margin:5}}
                        step={10}
                        maximumValue={1000}
                        value={cuttoffFrequency}
                        onValueChange={(value) =>{
                           
                            FilterECG.NotchFilter_CuttOffFrequency = value;
                            setCuttoffFrequency(value)
                           
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
                <View style={{flex:1,margin:2}}>
                    <Text>bandwith: {bandwidth}</Text>
                    <Slider  
                        minimumValue={0}
                        style={{margin:5}}
                        step={10}
                        maximumValue={500}
                        value={bandwidth}
                        onValueChange={(value) =>{
                           
                            FilterECG.NotchFilter_Bandwidth = value;
                            setBandwidth(value)
                           
                            
                        }}
                        thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                        thumbProps={{
                        Component: Animated.Image,
                        source: {
                            uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                        },
                        }}
                        />
                </View>
            </Card>
        )
    }
   
    function FiltersOrder(props){
        const [filtersUpdateList,setFiltersUpdateList]= useState(FilterECG.Filters_order)

       useEffect(()=>{
        filtersEventListener.on(FilterECG.pick_a_filter_listener,(newFilterList = [])=>{
            const tempList = [];

            newFilterList.forEach((value)=>{
                tempList.push(value);
            })
            console.log("tempList",tempList)

            setFiltersUpdateList(tempList);
        })
       },[filtersUpdateList])

        const renderItem = ({ item,index}) => (
            <Text key={index} style={{flex:1,padding:20,
            backgroundColor:"#F28D77",color:"white",fontSize:18,margin:5,borderRadius:10}}>{item}</Text>
          );
        
        
        
       
        return(
            <Card containerStyle={{margin:5,backgroundColor:"#EBEBEB"}}>
                <Card.Title style={{fontSize:32}}>Filters Order</Card.Title>
                <FlatList
                    keyExtractor={filter=>filter}
                    data={filtersUpdateList}
                    renderItem={renderItem}
                    horizontal={true}
                    style={{width:"100%"}}
                    
                />
            </Card>
        )
    }
    return (
        <Overlay  isVisible={props.visible} 
        onBackdropPress={toggleOverlay} 
        style={{flex:1}}
        fullScreen={true}>
                <ScrollView style={{width:"100%",height:"100%"}}>
                  <Text style={{width:"30%",textAlign:"center",fontWeight:"bold",fontSize:18}}>Choose your settings</Text>

                  <SavitzkyGolayComponent/>

                  <HighPassFilterComponent/>

                  <LowPassFilterComponent/>

                  <NotchFilterComponent/>

                  <Card containerStyle={{margin:5}}>
                    <Card.Title style={{fontSize:32}}>Sample rate</Card.Title>
                    <Text style={{fontSize:24,width:"100%",textAlign:"center",margin:5}}>{sampleRate} seconds</Text>
                    <Slider
                            maximumValue={5}
                            minimumValue={0}
                            style={{margin:5}}
                            step={0.5}
                            value={sampleRate}
                            onValueChange={(value) =>{
                                setSampleRate(value);
                            }}
                            thumbStyle={{ height: 18, width: 18, backgroundColor: '#FBB03B' }}
                            thumbProps={{
                            Component: Animated.Image,
                            source: {
                                uri: 'https://s3.amazonaws.com/uifaces/faces/twitter/ladylexy/128.jpg',
                            },
                            }}   
                     />
                  </Card>
                    <FiltersOrder />
                  <Button
                    title="Done"
                    containerStyle={{width:100,alignSelf:"center",margin:5}}
                    onPress={()=>{
                    BLESampleRate.setSampleRate(sampleRate);   
                      props.setVisible(!props.visible)    
                    }}
                  />
                  
                </ScrollView>
            </Overlay>
    )
}
