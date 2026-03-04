<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use App\Models\Utilisateur;
use Illuminate\Support\Facades\Hash;
class AuthentificationController extends Controller
{
    public function login(Request $request)
    {
        $request->validate([
            'email' => 'required|email',
            'password' => 'required',
        ]);
        $user = Utilisateur::where('email', $request->email)->first();
        if (!$user || !Hash::check($request->password, $user->password)) {
            return response()->json(['message' => 'Email ou mot de passe incorrect'], 401);
        }
        return response()->json([
            'user' => $user,
            'message' => 'Connexion réussie'
        ]);
    }    
    public function register(Request $request)
{
    $request->validate([
        'nom' => 'required|string|max:255',
        'prenom' => 'required|string|max:255',
        'matricule' => 'required|string|max:100|unique:utilisateurs,matricule',
        'email' => 'required|email|unique:utilisateurs,email',
        'password' => [
            'required',
            'string',
            'min:8',
            'regex:/[A-Za-z]/',
            'regex:/[0-9]/'
        ],
    ]);

    $user = Utilisateur::create([
        'nom' => $request->nom,
        'prenom' => $request->prenom, 
        'matricule' => $request->matricule,
        'email' => $request->email,
        'password' => Hash::make($request->password),
    ]);

    return response()->json([
        'user' => $user,
        'message' => 'Inscription réussie'
    ], 201);
}
}
