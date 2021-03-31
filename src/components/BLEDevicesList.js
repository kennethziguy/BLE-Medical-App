import React,{useState} from 'react';
import {connect} from 'react-redux';
import { Text, FlatList } from 'react-native';
import { TouchableOpacity } from 'react-native-gesture-handler';
import {setConnectedDevice,addDevice} from '../redux/actions/DeviceActions/actions';
import { View } from 'react-native';

function BLEDevicesList(props){
  const {
    setDevice,
  } = props.parentProps;

  const {
    devicesList,
  } = props;

    const renderItem = ({ item, index }) => (
      <TouchableOpacity style={{flex:1,borderBottomColor:"black",
          padding:10,margin:10,backgroundColor:index === props.selectedIndex?"#8DC9AA":"#FFFFFF",borderRadius:10}}
      onPress={()=>{
        setDevice(props.devicesList[index]);
        if(props.selectedIndex === index ){
          setConnectedDevice(-1);
        }else{
          setConnectedDevice(index);
        }
      
        }} >
        <Text style={{flex:1,fontSize:18,color:"black"}} numberOfLines={1}
        ellipsizeMode="tail">Device Id: {item.id}</Text>
        <Text style={{flex:1,fontSize:12}}>name: {item.name==null?"Unknown":item.name}</Text>
      </TouchableOpacity> 
    );
     
        return(
    
            <FlatList
              data={props.devicesList}
              renderItem={renderItem}
              keyExtractor={item => item.id}
              style={{flex:1}}
            />
        )
    }
   const mapStateToProps = state =>({
    devicesList: state.devicesObject.devices,
    selectedIndex: state.devicesObject.selectedIndex

   }) 
export default connect(mapStateToProps,{addDevice})(BLEDevicesList);