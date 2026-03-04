<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('membre_equipes', function (Blueprint $table) {
            $table->id();
            $table->string('libelle_membre')->nullable();
            $table->string('matricule_membre')->nullable();
            $table->string('role_membre')->nullable();
            $table->enum('type_membre', ['interne', 'externe'])->nullable(); 
            $table->boolean('acceptemergerequestmain')->nullable();
            $table->boolean('acceptemergerequestdev')->nullable();
            $table->boolean('pushducodedanslabranchedev')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('membre_equipes');
    }
};
