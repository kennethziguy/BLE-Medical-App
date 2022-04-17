import { View, Text,Dimensions,StyleSheet,TextInput,KeyboardAvoidingView,ScrollView, Platform } from 'react-native'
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

export default function EditNotes(props){
    const [open, setOpen] = useState(false);
    const management = new MainUserManagement(store.getState().userDataStorageObject.userProfile)
    const [scaleGraph,setScaleGraph] = useState(new Animated.Value(1))

    const {route} = props
    const {params} = route
    const {item:AnomalyItemData} = params;

    const patientNotesToProviderRef = useRef()
    const providerNotesToPatientRef = useRef()
    const providerOnlyNotes = useRef()


 

    function displayEditableSection(text){
      if( text === 'Patient Notes' && management.getUserType() === 'Patient' )
        return true
      else if( (text === 'To Patient' || text === 'My Notes') && management.getUserType() === 'Provider')
        return true
      else
        return false

    }

    function AnomaliesCount(){
      return(
        <View
        style={{width:'85%',padding:scale(10),borderRadius:scale(10),alignSelf:'center',marginTop:'5%',alignContent:'center',alignItems:'center',backgroundColor:'rgba(20,38,78,200)'}}>
        <Text style={{color:'white',width:'100%',fontWeight:'900',fontSize:scale(20),textAlign:'left'}}> Health Status</Text>
       
        <View style={{marginTop:scale(20),width:'100%'}}>
            <Text style={{color:'white',width:'100%',fontWeight:'300',fontSize:scale(12),textAlign:'left'}}> This patient has had 5 PVC</Text>
        </View>

      </View>
      )
    }
    

    function Headers({text}){

      
      return(
        <View style={{flexDirection:'row'}}>
       
           <Text allowFontScaling={true} numberOfLines={1} style={[styles.filterTitle]}>{text}</Text>

    {displayEditableSection(text)? <Avatar 
                source={require("../../../../../../../assets/icons/pencil.png")}
                size='small'
                avatarStyle={{
                resizeMode:'contain',
                marginTop:'30%' }}
                         
                      
                        /> :<></>}
       
        </View>
      )
    }
    function PatientNotesToProvider({text}){
      return(
        <View style={{flexGrow:5}}>
            <Headers text={text}/>
             <TextInput
                style={styles.TextEditStyle}
                onChangeText={(text)=>{
                  AnomalyItemData.setPatientNotesForProvider(text)
                }}
                accessibilityRole='text'
                scrollEnabled={true}
                keyboardType="default"
                multiline={true}
                maxLength={200}
                allowFontScaling={true}
                placeholderTextColor='white'
                defaultValue={`${AnomalyItemData.getPatientNotesForProvider()}`}
                editable={management.getUserType() === 'Patient'?true:false}
              />
        </View> 
      )
    }
    function ProviderNotesToPatient({text}){
      return(
        <View style={{flexGrow:5}}>
         <Headers text={text}/>
        
             <TextInput
                style={styles.TextEditStyle}
                onChangeText={(text)=>{
                  AnomalyItemData.setProviderNotesForPatient(text)
                }}
                accessibilityRole='text'
                scrollEnabled={true}
                keyboardType="default"
                multiline={true}
                maxLength={200}
                allowFontScaling={true}
                placeholderTextColor='white'
                defaultValue={`${AnomalyItemData.getProviderNotesForPatient()}`}
                editable={management.getUserType()=== 'Provider'?true:false}

              />
        </View>
      )
    }
    function ProviderOnlyNotes({text}){
      return(
        <View style={{flexGrow:5}}>
           <Headers text={text}/>
             <TextInput
                style={styles.TextEditStyle}
                onChangeText={(text)=>{
                  AnomalyItemData.setProviderNotesForProvider(text)
                }}
                accessibilityRole='text'
                scrollEnabled={true}
                keyboardType="default"
                multiline={true}
                placeholderTextColor='white'
                defaultValue={`${AnomalyItemData.getProviderNotes()}`}
                allowFontScaling={true}
                maxLength={200}

              />
        </View>
      )
    }

    function CancelButton(){
      return(
        <View style={{height:'6%',flexDirection:'row',width:'100%',alignItems:'flex-end',borderRadius:scale(2),borderBottomWidth:scale(3),marginLeft:scale(5),marginRight:scale(5),borderBottomColor:'grey'}}>
            <TouchableOpacity onPress={()=>{
         
             props.navigation.goBack()
             }}>
           <Avatar 
                source={require("../../../../../../../assets/icons/close.png")}
                containerStyle={{}}

                size='small'
                avatarStyle={{
                  resizeMode:'contain',
                  tintColor:'grey',
                  width:'60%',
                  marginLeft:scale(10)
                }}
            
              
              />    
           </TouchableOpacity>
          <Text style={{flex:1,color:'white',textAlign:'center',fontWeight:'bold',
                      fontSize:scale(18),
                      textDecorationColor:'grey',
                      paddingBottom:scale(5),
                      fontWeight:'900',
                      marginRight:scale(40)
                     }} >Add A Note</Text>
            
        
      </View>
      )
    }

function GridGraph(){
  return(
    <View style={{flex:2,}}>
    <View style={{flexDirection:"row",flex:1}}>
 
    
      
          <ECGPaperScale firstAnomalySegment={AnomalyItemData.getAllDataPoints()[0].signal} type={AnomalyItemData.getLabel()}/>
    </View>
    <View style={{flexDirection:'row',justifyContent:'flex-end',marginTop:'-2%'}}>
    <TouchableOpacity onPressOut={()=>  props.navigation.navigate('FocusAnomalyScreen',{
                    item:AnomalyItemData,
                })}>
          <Avatar 
                  source={require("../../../../../../../assets/icons/expand.png")}
                  size='small'
                  avatarStyle={{
                  resizeMode:'contain', 
                  tintColor:'white',
                  opacity:0.8,
                  width:'80%',
                  marginRight:'5%',
                  marginTop:'-46%'
                }}/>
        </TouchableOpacity>
    </View>
    
    
 </View>
  )
}
   function Graph(){
    return(
      <View style={{backgroundColor:'black',height:scale(300)}}>
           <View style={{width:'100%',flexDirection:'row'}}>
                <Text style={{textAlign:'right',width:'100%',paddingRight:scale(10),color:'white',fontWeight:'bold',fontSize:scale(12),opacity:0.5,textDecorationLine:'underline'}}>{AnomalyItemData.hasBeenReviewed()}</Text>
             </View>

            <View style={{flexGrow:1,marginLeft:scale(5),marginRight:scale(5),marginBottom:scale(5),backgroundColor:'black'}}>

            <GridGraph/>

            </View>

      </View>
    )
  }
    function SlideNotes(){
      return(
            <View style={{flex:1}}>
            <ScrollView  scrollEnabled={true}   contentContainerStyle={{flexGrow:1,paddingBottom:'6%'}}>
            <Text style={{color:'#85B4F2',textAlign:'center',fontSize:scale(16),fontWeight:'900',opacity:1,padding:scale(10)}}>{AnomalyItemData.getLabel()}  ON</Text>

              <Text style={{color:'white',textAlign:'center',fontSize:scale(10),opacity:.8,marginTop:'-2%',marginBottom:'2%'}}>{AnomalyItemData.getLabelDateTime()}</Text>



              <Graph/>
              <View style={{flexGrow:1,marginTop:'-5%'}}>
                    <PatientNotesToProvider text={'Patient Notes'}/>
                    <ProviderNotesToPatient text={'To Patient'}/>
                    {management.getUserType()=== 'Provider'?<ProviderOnlyNotes text={'My Notes'}/>:< ></>}
              </View>

             <TouchableOpacity    containerStyle={{
              alignSelf:'center',marginTop:scale(20),width:'60%',
              alignItems:'center',height:'7%',marginBottom:scale(50),
              backgroundColor:'#8DC9AA',borderRadius:scale(10)
            }} 
            onPress={async () => {

                  if(management.getUserType() === 'Provider'){
                    AnomalyItemData.updateProviderAnomaly().then(()=>{
                      return AnomalyItemData.setHasBeenReviewed()
                    }).finally(()=>{
                      props.navigation.goBack()
  
                    })
                  }else{
                    AnomalyItemData.updateProviderAnomaly().finally(()=>{
                      props.navigation.goBack()
  
                    })
                  }
                  
                }} 
                
                >
                  <View style={{justifyContent:'center',alignItems:'center',alignContent:'center',flex:1,}}>
                    <Text style={{color:'black',alignSelf:'center',lineHeight:scale(30),textAlign:'center',fontSize:scale(14),textAlignVertical:'center',fontWeight:'bold'}}>Save Notes</Text>
                  </View>
                </TouchableOpacity>
            



            </ScrollView>
            </View>

      )
    }


    return(
        <SafeAreaView style={{flex:1,backgroundColor:'#0b0a0a'}} >
            <CancelButton/>
            <KeyboardAvoidingView enabled={true}  behavior={'height'}  style={{height:'100%'}}> 
                <SlideNotes/>
            </KeyboardAvoidingView>
          </SafeAreaView>
     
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
        TextEditStyle:{
          flex:5,
          width:'90%',
          alignSelf:'center',
          backgroundColor:'grey',
          color:'white',
          fontSize:scale(15),
          padding:scale(3),
          textAlignVertical:'top',
          minHeight:'20%',
          marginBottom:'10%'
        }
  })