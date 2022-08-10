import { View, Text,Dimensions,StyleSheet,TextInput,KeyboardAvoidingView,ScrollView, Platform, InteractionManager } from 'react-native'
import React,{useState,useRef, useEffect} from 'react'
import SlidingUpPanel from 'rn-sliding-up-panel';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {Avatar,} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainUserManagement } from '../../../../../../../model/UserManagement/MainUserManagement';
import { store } from '../../../../../../../redux';
import LabeledChart from '../../LabeledChart.js'
import Animated from 'react-native-reanimated';
import GraphList from '../../../../FocusAnomalyScreen/components/GraphList';
import { Card, ListItem, Button, Icon } from 'react-native-elements'
import { LineChart,XAxis } from 'react-native-svg-charts'
import CustomGrid from '../../../../FocusAnomalyScreen/components/CustomGrid';
import { PinchGestureHandler, State } from 'react-native-gesture-handler'
import ECGPaperScale from '../../../../../../../components/ECGPaperScale';
import {material} from 'react-native-typography'
import ECGGraphHeader from '../../../../../../../components/ECGGraphHeader';
import AnomalyCorrectionDropdown from './AnomalyCorrectionDropdown'
import CancelMenu from './CancelMenu'
import AnomalyGraph from './AnomalyGraph'
import LabelAnomaly from './LabelAnomaly'
import EditNotesItem from './EditNotesItem'
import { EditNotesContext } from '../AnomalyItemContext';

export default function EditNotes(props){
    const [open, setOpen] = useState(false);
    const [needsEdit,setEditNotesItem] = useState(null)
    const management = new MainUserManagement(store.getState().userDataStorageObject.userProfile)
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    const {route,navigation} = props
    const {params} = route
    const {item:AnomalyItemData} = params;




    return(
       <EditNotesContext.Provider value={{
        addNoteContextObject:{
          setEditNotesItem:setEditNotesItem,
          needsEdit:needsEdit
        }
       }}>
         <SafeAreaView style={{flex:1,backgroundColor:'#0b0a0a'}} >
            {needsEdit === null? 
            <ScrollView nestedScrollEnabled={true}>
                <CancelMenu AnomalyItemData={AnomalyItemData} navigation={navigation}/>

                <Text style={[material.titleWhite,{color:'#85B4F2',textAlign:'center',padding:scale(10)},]}>{AnomalyItemData.getLabel()}  ON</Text>

                <Text style={{color:'white',textAlign:'center',fontSize:scale(10),opacity:.8,marginTop:'-2%',marginBottom:'2%'}}>{AnomalyItemData.getLabelDateTime()}</Text>

                <AnomalyGraph AnomalyItemData={AnomalyItemData} navigation={navigation}/>

                <LabelAnomaly AnomalyItemData={AnomalyItemData} management={management} navigation={navigation}/>
             </ScrollView>
            :<EditNotesItem AnomalyItemData={AnomalyItemData}/>}
          </SafeAreaView>
       </EditNotesContext.Provider>
     
    )
  }

 
 
 
  const styles = StyleSheet.create({
      filterResultText:{
        textAlign:'center',
        fontSize:scale(15),
        opacity:0.8,
        color:'white',
        borderRadius:scale(15),
        height:scale(40),
        paddingTop:'2%',
      },
      anomalyFilter:{
          color:'white',
          textAlign:'center',
          fontSize:scale(15),
          padding:scale(10),
          marginBottom:'3%',
          borderRadius:scale(15),
          width:'70%',
          opacity:0.8,
          fontWeight:'bold'

      },
      filterTitle:{
          textAlign:'left',
          fontSize:scale(14),
          fontWeight:'bold',
          padding:scale(10),
          marginBottom:'3%',
          color:'white',
          borderRadius:scale(15)
        },
        positionDropdown:{
          flex:1
        }
       
       
  })