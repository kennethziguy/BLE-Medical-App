import { View, Text,ScrollView,StyleSheet,TextInput } from 'react-native'
import React,{useState,useContext} from 'react'
import AnomalyCorrectionDropdown from './AnomalyCorrectionDropdown'
import { TouchableOpacity } from 'react-native-gesture-handler'
import { scale } from 'react-native-size-matters';
import {material} from 'react-native-typography'
import {Avatar,Divider} from 'react-native-elements'
import ECGGraphHeader from '../../../../../../../components/ECGGraphHeader';
import { EditNotesContext } from '../AnomalyItemContext';

export default function LabelAnomaly({AnomalyItemData,management,navigation}){
    return(
          <View >
                <FilterMenu/>
                {management.getUserType()=== 'Provider'?<AnomalyCorrectionDropdown layoutStyle={styles.dropdownLayout} item={AnomalyItemData}/>:<></>}
                <NotesContainer AnomalyItemData={AnomalyItemData} management={management}/>
                <SaveButton AnomalyItemData={AnomalyItemData} management={management} navigation={navigation}/>

          </View>

    )
  }

  function FilterMenu(){
    return(
        <View>
            <Text style={{color:'white',fontSize:scale(18),paddingBottom:'2%'}}>Filters</Text>
            <ECGGraphHeader hasNoBackButton={true} hasNoProfilePic={true}/>
        </View>
    )
  }

  function NotesContainer({AnomalyItemData,management}){
    return(
        <View style={{marginTop:'10%'}}>
            <Text style={{color:'white',fontSize:scale(18)}}>Notes</Text>
            <PatientNotesToProvider  AnomalyItemData={AnomalyItemData} management={management} />
            <ProviderNotesToPatient  AnomalyItemData={AnomalyItemData} management={management}/>
            {management.getUserType()=== 'Provider'?<ProviderOnlyNotes AnomalyItemData={AnomalyItemData} management={management} />:< ></>}
        </View>
    )
  }
   
  function SaveButton({management,AnomalyItemData,navigation}){
 
    return(

        <TouchableOpacity    containerStyle={{
            alignSelf:'center',marginTop:'10%',width:'80%',
            alignItems:'center',marginBottom:scale(70),
            backgroundColor:'#8DC9AA',borderRadius:scale(10),
            height:scale(50)
          }} 
          onPress={async () => {

                if(management.getUserType() === 'Provider'){
                    if(AnomalyItemData.getNewLabel())
                         AnomalyItemData.setHasBeenReviewed()
                    else if(AnomalyItemData.getNewLabel() === undefined && (AnomalyItemData.getProviderNotesForPatient().length > 0 || AnomalyItemData.getProviderNotes().length > 0)  )
                         AnomalyItemData.setUnderReview()
                    else
                        AnomalyItemData.setNeedsReview()
                }
                
                await AnomalyItemData.updateAPIAnomaly()
                navigation.goBack()

              }} 
              
              >
                <View style={{justifyContent:'center',alignItems:'center',alignContent:'center',flex:1,}}>
                  <Text style={[
                    {color:'black',alignSelf:'center',lineHeight:scale(30),textAlign:'center',fontSize:scale(14),textAlignVertical:'center',fontWeight:'bold',},
                    material.button
                  ]}>Save Notes</Text>
                </View>
              </TouchableOpacity>
    )
  }



  function ProviderOnlyNotes({text,AnomalyItemData,management}){
    const [charactersLength,setCharactersLength] = useState(AnomalyItemData.getProviderNotes().length)
    
    //Get EditNotes Context
    const context = useContext(EditNotesContext)
    const {addNoteContextObject} = context;
    const {setEditNotesItem} = addNoteContextObject

    return(
      <TouchableOpacity style={styles.notesParent} onPress={()=>setEditNotesItem('ProviderOnlyNotes')}>
            <Text style={styles.clikeableNotes}>Note to self</Text>
            {charactersLength > 0? <Text style={styles.notes}>{
                AnomalyItemData.getProviderNotes()
            }</Text>:<></>}
        <Divider style={{marginTop:'2%'}}/>

      </TouchableOpacity> )
  }


  function PatientNotesToProvider({management,AnomalyItemData}){
    const [charactersLength,setCharactersLength] = useState(AnomalyItemData.getPatientNotesForProvider().length)

     //Get EditNotes Context
     const context = useContext(EditNotesContext)
    const {addNoteContextObject} = context;
    const {setEditNotesItem} = addNoteContextObject
    return(
      <TouchableOpacity style={styles.notesParent} disabled={management.getUserType()=== 'Provider'?true:false}
         onPress={()=>setEditNotesItem('PatientNotesToProvider')}>
      
            <Text style={styles.clikeableNotes}>Patient notes to provider</Text>
            {charactersLength > 0? <Text style={styles.notes}>{
                AnomalyItemData.getPatientNotesForProvider()
            }</Text>:<></>}
        <Divider style={{marginTop:'2%'}}/>

      </TouchableOpacity> 
    )
  }
 
  
  function ProviderNotesToPatient({text,management,AnomalyItemData}){
    const [charactersLength,setCharactersLength] = useState(AnomalyItemData.getProviderNotesForPatient().length)

    //Get EditNotes Context
    const context = useContext(EditNotesContext)
    const {addNoteContextObject} = context;
    const {setEditNotesItem} = addNoteContextObject

    return(
        <TouchableOpacity style={styles.notesParent} 
        disabled={management.getUserType()=== 'Patient'?true:false}
        onPress={()=>setEditNotesItem('ProviderNotesToPatient')}>
                <Text style={styles.clikeableNotes}>Provider notes to patient</Text>
                {charactersLength > 0? <Text style={styles.notes}>{
                    AnomalyItemData.getProviderNotesForPatient()
                }</Text>:<></>}
                <Divider style={{marginTop:'2%'}}/>

        </TouchableOpacity>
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
      },
      NotesLength:{
        color:'white',
        textAlign:'right',
        paddingRight:'5%',
        paddingTop:'1%',
      },
      clikeableNotes:{
        color:'#58A6FF',
        fontSize:scale(16)
      },
      notesParent:{
        padding:'2%'
      },
      notes:{
        padding:'1%',
        color:'white',
        paddingLeft:'4%'
      },
      dropdownLayout:{
        position:'relative',
        zIndex:2,

      }
})