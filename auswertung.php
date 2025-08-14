<html>
<head>
    <title>Tank-Berechnung</title>
    <meta name="viewport" content="width=device-width, initial-scale=1" /> 

    <link rel="stylesheet" type="text/css" href="style.css">
</head>
<body>

<?php
$zeileFarbigMarkiert = false;

$masse=$_POST['masse'];
$dichte=$_POST['dichte'];
if($dichte == "") {
    $dichte = $_POST['dichten_options'];
}
$pi = pi();

// Empfängt Daten und dekodiert als JSON.
$data = $_POST['tank_data'];
if($data != "") {
    $data = json_decode($data,true);
}
else {
    echo "<font color='red' size=10>ERROR</font>";
}

if(array_key_exists('Dichte in kg/m3',$data)) {
    $dichte = (int) $data['Dichte in kg/m3'];
}

if(array_key_exists('Ausgewählte Kammer Volumen',$data)) {
    $kapazitaet = ((int) $data['Ausgewählte Kammer Volumen']);
}
else if(array_key_exists('Volumen qm',$data)) {
    $kapazitaet = ((int) $data['Volumen qm']) * 1000;
}
else if(array_key_exists('Volumen gesamt',$data)) {
    $kapazitaet = (int) substr(str_replace(',', '', $data['Volumen gesamt']), 0, 5);
}
else {
    $kapazitaet = $data['kammern'][0];
}

// TODO: Kapazität für mehrere Kammern unterstützen.
// Aktuell: Nimmt größte Kammer
// $kapazitaet = max($data['kammern']);

// Setzt den Titel
if(array_key_exists('Container', $data)) {
    $title = $data['Container'];
} 
else if(array_key_exists('Pol. Kennzeichen', $data)) {
    $title = $data['Pol. Kennzeichen'];
}
else {
    $title = "Manuelle Eingabe";
}

// Setzt den Radius
if(array_key_exists('durchmesser', $data)) {
    $radius = $data['durchmesser'] / 2;
} 
else {
    $radius = 1;
}
$laenge = $kapazitaet / ($pi * $radius * $radius);
$hoehe = $radius*2;
$literErwartet = $masse/$dichte * 1000;
if ($radius != 1) {
	$stopwert = 0.01;
}
else {
	$stopwert = 0;
}

?>
<h1><?php echo $title; ?></h1>
<table width="100%" >
    <tr>
        <td>
        <b>Kammer:</b> <i><?php echo number_format($kapazitaet, 0, ',', '.'); ?>L </i><br>
            <b>Ladung:</b> <i><?php echo number_format($masse, 0, ',', '.') ?>kg - <b><font color="green"><?php echo number_format($literErwartet, 0, ',', '.'); ?>L</font></b></i>
        </td>
        <td align="right">Dichte: <i><?php echo $dichte; ?> kg/m<sup>3</sup></i></td>
    </tr>
</table>

<p id="cm-result" style="
    font-size: 30pt;
    color: green;
    "><span id="cm-value">
        0</span> cm
    </p>

<table width="100%" style="text-align: center;">
    <tr>
        <th>H&ouml;he bis Rand <br> in cm</th>
        <th colspan="2">F&uuml;llmenge</th>
        <th>F&uuml;llh&ouml;he <br> in cm</th>
    </tr>
<?php while($hoehe > $stopwert) { 
	$liter = ($radius*$radius*acos(1-$hoehe/$radius)-2*sqrt(2*$radius*$hoehe-$hoehe*$hoehe)*(($radius-$hoehe)/2))*$laenge;
	$kilogramm = $liter / 1000 * $dichte;

    // Wahr, wenn die erwartete Litermenge das erste Mal überschritten wird.
    if(!$zeileFarbigMarkiert) {
        if($liter - $literErwartet < 0) {
            echo "<tr style='color: white; background-color: green; font-weight: bold;'>";
            $zeileFarbigMarkiert = true;
            $cmBisOberkante = ($radius*2-$hoehe)*100;

            if($cmBisOberkante > 0) {
                echo "<script>
                document.getElementById('cm-value').innerHTML = $cmBisOberkante;
                </script>";
            }
            else {
                echo "<script>
                document.getElementById('cm-result').innerHTML = 'ZU VOLL';
                document.getElementById('cm-result').style.color = 'red';
                </script>";
            }

            echo "<script>
            document.getElementById('cm-value').innerHTML = $cmBisOberkante;
            </script>";
        }
    }
    else {
        echo "<tr>";
    }
    
	?>
        <td width="15%" style="border-bottom: 1px solid;"><?php echo ($radius*2-$hoehe)*100 ; ?></td>    
        <td width="35%" style="border-bottom: 1px solid;"><?php echo number_format($liter, 0, ',', '.') ; ?>L</td>
        <td width="35%" style="border-bottom: 1px solid;"><?php echo number_format($kilogramm, 0, ',', '.') ; ?>kg</td>     
        <td width="15%" style="border-bottom: 1px solid;"><?php echo $hoehe*100 ; ?></td>
    </tr>
<?php $hoehe = $hoehe - 0.01; }  ?>
    <tr>
        <td><?php echo $radius*200; ?></td>
        <td>0</td>
        <td>0</td>
        <td>0</td>
    </tr>
</table>

</body>
</html>