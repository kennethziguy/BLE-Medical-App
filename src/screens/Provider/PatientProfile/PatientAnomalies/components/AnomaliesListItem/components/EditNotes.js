import { View, Text,Dimensions,StyleSheet,TextInput,KeyboardAvoidingView,ScrollView, Platform } from 'react-native'
import React,{useState,useRef, memo, useCallback, useEffect} from 'react'
import SlidingUpPanel from 'rn-sliding-up-panel';
import { TouchableOpacity } from 'react-native-gesture-handler'
import {RadioButton} from 'react-native-paper'
import {Avatar,Button} from 'react-native-elements'
import { scale } from 'react-native-size-matters';
import DatePicker  from 'react-native-date-picker'
import { SafeAreaView } from 'react-native-safe-area-context';
import { MainUserManagement } from '../../../../../../../model/UserManagement/MainUserManagement';
import { store } from '../../../../../../../redux';

export default function EditNotes(props){
    const [open, setOpen] = useState(false);
    const management = new MainUserManagement(store.getState().userDataStorageObject.userProfile)

    const {route} = props
    const {params} = route
    const {item:AnomalyItemData} = params;

    const patientNotesToProviderRef = useRef()
    const providerNotesToPatientRef = useRef()
    const providerOnlyNotes = useRef()

    const ref = useRef(null);

    useEffect(()=>{

      if(ref.current)setTimeout(()=>ref.current.show(Dimensions.get('screen').height),600)

    

    },[props.navigation])

    function displayEditableSection(text){
      if( text === 'Patient Notes' && management.getUserType() === 'Patient' )
        return true
      else if( (text === 'To Patient' || text === 'My Notes') && management.getUserType() === 'Provider')
        return true
      else
        return false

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
        <>
            <Headers text={text}/>
             <TextInput
             ref={patientNotesToProviderRef}
                style={styles.TextEditStyle}
                onChangeText={(text)=>{
                  AnomalyItemData.setPatientNotesForProvider(text)
                }}
                accessibilityRole='text'
                scrollEnabled={true}
                keyboardType="default"
                multiline={true}
                allowFontScaling={true}
                placeholderTextColor='white'
                defaultValue={`${AnomalyItemData.getPatientNotesForProvider()}`}
                editable={management.getUserType() === 'Patient'?true:false}
              />
        </> 
      )
    }
    function ProviderNotesToPatient({text}){
      return(
        <>
         <Headers text={text}/>
        
             <TextInput
             ref={providerNotesToPatientRef}
                style={styles.TextEditStyle}
                onChangeText={(text)=>{
                  AnomalyItemData.setProviderNotesForPatient(text)
                }}
                accessibilityRole='text'
                scrollEnabled={true}
                keyboardType="default"
                multiline={true}
                allowFontScaling={true}
                placeholderTextColor='white'
                defaultValue={`${AnomalyItemData.getProviderNotesForPatient()}`}
                editable={management.getUserType()=== 'Provider'?true:false}

              />
        </>
      )
    }
    function ProviderOnlyNotes({text}){
      return(
        <>
           <Headers text={text}/>
             <TextInput
             ref={providerOnlyNotes}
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
              />
        </>
      )
    }

    function CancelButton(){
      return(
        <View style={{width:'90%',marginBottom:'5%',marginTop:'10%',alignItems:'flex-end'}}>
           <TouchableOpacity onPress={()=>{
              ref.current.hide()
              ref.current.hide()
             setTimeout(()=>props.navigation.goBack(),80)
             }}>
           <Avatar 
                source={require("../../../../../../../assets/icons/close.png")}
                containerStyle={{}}

                size='small'
                avatarStyle={{
                  resizeMode:'contain',
                  tintColor:'grey',
                  width:'60%'
                }}
            
              
              />    
           </TouchableOpacity>
      </View>
      )
    }

   function Intro(){
     return (
       <>
        <Text style={{color:'white',width:'100%',textAlign:'center',fontSize:scale(18)}}>{AnomalyItemData.getLabelDateTime()}</Text>
        <Text style={{color:'white',width:'100%',textAlign:'center',fontSize:scale(12),opacity:0.4,paddingTop:scale(5)}}>{AnomalyItemData.hasBeenReviewed()}</Text>

       </>
     )
   }
    function SlideNotes(){
      return(
        <KeyboardAvoidingView enabled={management.getUserType()=== 'Patient'?false:true}  behavior={Platform.OS === 'android'?'height':"padding"}  style={{height:Dimensions.get('screen').height}} contentContainerStyle={{height:Dimensions.get('screen').height}}> 
                <ScrollView  scrollEnabled={true} style={{height:Dimensions.get('screen').height }} contentContainerStyle={{height:Dimensions.get('screen').height}}>

       <SafeAreaView style={{height:Dimensions.get('screen').height,backgroundColor:'black'}} >



               <SlidingUpPanel ref={ref} allowDragging={false}
        height={Dimensions.get('screen').height }

        draggableRange={{top:Dimensions.get('screen').height ,bottom:0}}
        friction={10}
        >
         <View style={{height:Dimensions.get('screen').height,backgroundColor:'#0D0D0D'}}>

                  <CancelButton/>
                  <Intro/>
                <View style={{flex:8}}>
                <PatientNotesToProvider text={'Patient Notes'}/>
                <ProviderNotesToPatient text={'To Patient'}/>
                {management.getUserType()=== 'Provider'?<ProviderOnlyNotes text={'My Notes'}/>:<></>}
                
              
                </View>

                
                   


                <TouchableOpacity    containerStyle={{
                  alignSelf:'center',marginTop:scale(20),width:'30%',
                  alignItems:'center',height:'5%',marginBottom:scale(20),
                  backgroundColor:'#8C8C8C',
                }} 
                onPress={() => {
                      if(ref.current === undefined)return;
                      AnomalyItemData.updateProviderAnomaly().then(()=>{
                        return AnomalyItemData.setHasBeenReviewed()
                      }).then(()=>{
                        ref.current.hide()
                        ref.current.hide()

                      }).finally(()=>{
                        props.navigation.goBack()

                      })
                    }} 
                    
                    >
                      <Text style={{color:'black',flex:1,alignSelf:'center',lineHeight:scale(30),textAlign:'center',fontSize:scale(16),textAlignVertical:'center'}}>Save</Text>
                    </TouchableOpacity>
           </View>


          </SlidingUpPanel>

        </SafeAreaView>
        </ScrollView>

        </KeyboardAvoidingView>


      )
    }

    return(
        <View style={{flex:1,backgroundColor:'black'}}>
            <SlideNotes/>
        </View>
     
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
        }
  })